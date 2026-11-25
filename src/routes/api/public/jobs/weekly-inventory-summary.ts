import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

export const Route = createFileRoute("/api/public/jobs/weekly-inventory-summary")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const authFailure = await authenticateCronRequest(request);
        if (authFailure) return authFailure;
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        // Skip if an automatic summary exists in the last 6 days (no duplicate AI cost on re-runs).
        const since = new Date(Date.now() - 6 * 24 * 3600 * 1000).toISOString();
        const { data: recent } = await supabaseAdmin.from("inventory_weekly_summaries")
          .select("id").eq("is_automatic", true).gte("created_at", since).limit(1);
        if (recent && recent.length > 0) {
          await supabaseAdmin.from("weekly_summary_runs").insert({ result: "건너뜀", message: "최근 6일 안에 자동 요약이 이미 있습니다." });
          return Response.json({ skipped: true });
        }
        try {
          const { buildWeeklySummary } = await import("@/lib/weekly-summary.server");
          const built = await buildWeeklySummary(supabaseAdmin);
          const { error } = await supabaseAdmin.from("inventory_weekly_summaries").insert({ ...built, created_by: null, is_automatic: true });
          if (error) throw error;
          await supabaseAdmin.from("weekly_summary_runs").insert({ result: "성공", change_count: built.change_count });
          return Response.json({ success: true, changes: built.change_count });
        } catch (e) {
          console.error("weekly summary failed", e);
          await supabaseAdmin.from("weekly_summary_runs").insert({ result: "실패", message: "요약 생성 중 오류가 발생했습니다." });
          return Response.json({ success: false }, { status: 500 });
        }
      },
    },
  },
});
