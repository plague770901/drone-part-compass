import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const partIdSchema = z.string().regex(/^DP-\d{3}-\d{2}$/);
const stockSchema = z.object({
  partId: partIdSchema,
  quantity: z.number().int().min(0).max(1_000_000),
});

export const getSharedInventory = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase } = context;
    const [profileResult, roleResult, stockResult, photoResult] = await Promise.all([
      supabase.from("profiles").select("display_name").eq("user_id", context.userId).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", context.userId).maybeSingle(),
      supabase.from("part_inventory").select("part_id, quantity, updated_at, updated_by"),
      supabase.from("part_photos").select("part_id, storage_path, is_removed, updated_at"),
    ]);
    if (profileResult.error || roleResult.error || stockResult.error || photoResult.error) {
      throw new Error("공동 재고 자료를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
    }
    if (!profileResult.data || !roleResult.data) {
      throw new Error("직원 등록 정보를 찾지 못했습니다. 관리자에게 문의해 주세요.");
    }

    const paths = (photoResult.data ?? [])
      .map((row) => row.storage_path)
      .filter((path): path is string => Boolean(path));
    const signedUrls: Record<string, string> = {};
    if (paths.length > 0) {
      const { data, error } = await supabase.storage.from("part-photos").createSignedUrls(paths, 3600);
      if (error) throw new Error("공유 사진을 불러오지 못했습니다. 다시 시도해 주세요.");
      for (const item of data ?? []) {
        if (item.path && item.signedUrl) signedUrls[item.path] = item.signedUrl;
      }
    }

    let members: Array<{ userId: string; displayName: string; role: "admin" | "staff" }> = [];
    if (roleResult.data.role === "admin") {
      const [profiles, roles] = await Promise.all([
        supabase.from("profiles").select("user_id, display_name").order("display_name"),
        supabase.from("user_roles").select("user_id, role"),
      ]);
      if (profiles.error || roles.error) throw new Error("직원 권한 정보를 불러오지 못했습니다.");
      members = (profiles.data ?? []).map((profile) => ({
        userId: profile.user_id,
        displayName: profile.display_name,
        role: roles.data?.find((row) => row.user_id === profile.user_id)?.role ?? "staff",
      }));
    }

    return {
      profile: { displayName: profileResult.data.display_name, role: roleResult.data.role },
      stocks: stockResult.data ?? [],
      photos: (photoResult.data ?? []).map((row) => ({
        partId: row.part_id,
        storagePath: row.storage_path,
        isRemoved: row.is_removed,
        updatedAt: row.updated_at,
        url: row.storage_path ? signedUrls[row.storage_path] ?? null : null,
      })),
      members,
    };
  });

export const saveSharedStock = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => stockSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { data: saved, error } = await context.supabase.rpc("record_stock_change", {
      _part_id: data.partId,
      _quantity: data.quantity,
    });
    if (error || !saved?.[0]) throw new Error("재고를 저장하지 못했습니다. 다시 시도해 주세요.");
    return saved[0];
  });

export const importLocalStocks = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ entries: z.array(stockSchema).max(255) }).parse(input))
  .handler(async ({ data, context }) => {
    for (const entry of data.entries) {
      const { error } = await context.supabase.rpc("record_stock_change", {
        _part_id: entry.partId,
        _quantity: entry.quantity,
      });
      if (error) throw new Error(`${entry.partId} 재고를 가져오지 못했습니다.`);
    }
    return { imported: data.entries.length };
  });

const photoSchema = z.object({
  partId: partIdSchema,
  storagePath: z.string().max(400).nullable(),
  isRemoved: z.boolean(),
});

export const saveSharedPhoto = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => photoSchema.parse(input))
  .handler(async ({ data, context }) => {
    if (data.isRemoved === Boolean(data.storagePath)) {
      throw new Error("사진 저장 정보가 올바르지 않습니다.");
    }
    if (data.storagePath) {
      const expectedPrefix = `${context.userId}/${data.partId}-`;
      if (!data.storagePath.startsWith(expectedPrefix) || !data.storagePath.endsWith(".jpg")) {
        throw new Error("사진 파일 경로가 올바르지 않습니다.");
      }
    }

    const { data: previous, error: previousError } = await context.supabase
      .from("part_photos").select("storage_path").eq("part_id", data.partId).maybeSingle();
    if (previousError) throw new Error("기존 사진 정보를 확인하지 못했습니다.");

    const { error } = await context.supabase.from("part_photos").upsert({
      part_id: data.partId,
      storage_path: data.storagePath,
      is_removed: data.isRemoved,
      updated_by: context.userId,
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error("사진 정보를 저장하지 못했습니다.");

    if (previous?.storage_path && previous.storage_path !== data.storagePath) {
      await context.supabase.storage.from("part-photos").remove([previous.storage_path]);
    }
    return { ok: true };
  });

export const updateMyProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ displayName: z.string().trim().min(1).max(80) }).parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("profiles")
      .update({ display_name: data.displayName, updated_at: new Date().toISOString() })
      .eq("user_id", context.userId);
    if (error) throw new Error("이름을 저장하지 못했습니다.");
    return { displayName: data.displayName };
  });

export const updateEmployeeRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({
    userId: z.string().uuid(),
    role: z.enum(["admin", "staff"]),
  }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: isAdmin, error: adminError } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (adminError || !isAdmin) throw new Error("직원 권한을 변경할 수 있는 관리자 권한이 없습니다.");
    const { error } = await context.supabase.from("user_roles")
      .update({ role: data.role }).eq("user_id", data.userId);
    if (error) throw new Error("권한을 변경하지 못했습니다. 마지막 관리자는 일반 사용자로 바꿀 수 없습니다.");
    return { ok: true };
  });
