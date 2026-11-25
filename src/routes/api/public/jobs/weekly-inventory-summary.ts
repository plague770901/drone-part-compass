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
        if (recent && recent.length > 0) return Response.json({ skipped: true });
        try {
          const { buildWeeklySummary } = await import("@/lib/weekly-summary.server");
          const built = await buildWeeklySummary(supabaseAdmin);
          const { error } = await supabaseAdmin.from("inventory_weekly_summaries").insert({ ...built, created_by: null, is_automatic: true });
          if (error) throw error;
          return Response.json({ success: true, changes: built.change_count });
        } catch (e) {
          console.error("weekly summary failed", e);
          return Response.json({ success: false }, { status: 500 });
        }
      },
    },
  },
});
