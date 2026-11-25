import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import parts from "@/data/parts.json";

async function assertAdmin(context: { supabase: any; userId: string }) {
  const { data } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (!data) throw new Error("관리자만 이용할 수 있습니다.");
}

export const getLatestWeeklySummary = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data, error } = await context.supabase
      .from("inventory_weekly_summaries")
      .select("period_start, period_end, change_count, summary, created_at")
      .order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (error) throw new Error("주간 요약을 불러오지 못했습니다.");
    return data;
  });

export const generateWeeklySummary = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const end = new Date();
    const start = new Date(end.getTime() - 7 * 24 * 3600 * 1000);
    const { data: rows, error } = await context.supabase
      .from("inventory_history")
      .select("part_id, previous_quantity, quantity, changed_by, created_at")
      .gte("created_at", start.toISOString()).order("created_at").limit(2000);
    if (error) throw new Error("재고 변경 내역을 불러오지 못했습니다.");
    const { data: profiles } = await context.supabase.from("profiles").select("user_id, display_name");
    const names = new Map((profiles ?? []).map((p) => [p.user_id, p.display_name]));
    const partMap = new Map((parts as { id: string; name: string; model: string }[]).map((p) => [p.id, p]));
    let summary = "지난 7일간 공동 재고 변경 내역이 없습니다.";
    if (rows && rows.length > 0) {
      const lines = rows.map((r) => {
        const p = partMap.get(r.part_id);
        return `${r.created_at.slice(0, 16)} | ${p ? `${p.name}(${p.model})` : r.part_id} | ${r.previous_quantity ?? "기록없음"} → ${r.quantity} | ${names.get(r.changed_by) ?? "직원"}`;
      });
      const { summarizeChanges } = await import("./weekly-summary.server");
      summary = await summarizeChanges(lines);
    }
    const record = { period_start: start.toISOString(), period_end: end.toISOString(), change_count: rows?.length ?? 0, summary, created_by: context.userId };
    const { error: saveError } = await context.supabase.from("inventory_weekly_summaries").insert(record);
    if (saveError) throw new Error("요약을 저장하지 못했습니다.");
    return { ...record, created_at: end.toISOString() };
  });
