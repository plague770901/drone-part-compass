import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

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
      .select("period_start, period_end, change_count, summary, created_at, is_automatic")
      .order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (error) throw new Error("주간 요약을 불러오지 못했습니다.");
    return data;
  });

export const generateWeeklySummary = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { buildWeeklySummary } = await import("./weekly-summary.server");
    const built = await buildWeeklySummary(context.supabase);
    const record = { ...built, created_by: context.userId };
    const { error: saveError } = await context.supabase.from("inventory_weekly_summaries").insert(record);
    if (saveError) throw new Error("요약을 저장하지 못했습니다.");
    return { ...record, created_at: new Date().toISOString(), is_automatic: false };
  });

export const getSummaryRuns = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data, error } = await context.supabase.from("weekly_summary_runs")
      .select("ran_at, result, change_count, message").order("ran_at", { ascending: false }).limit(5);
    if (error) throw new Error("실행 기록을 불러오지 못했습니다.");
    return data ?? [];
  });
