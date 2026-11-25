import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { generateWeeklySummary, getLatestWeeklySummary, getSummaryRuns } from "@/lib/weekly-summary.functions";
import { nextWeeklyRun } from "@/lib/task-deadline";

const kst = (s: string | Date) => new Date(s).toLocaleString("ko-KR", { timeZone: "Asia/Seoul", month: "long", day: "numeric", weekday: "short", hour: "2-digit", minute: "2-digit" });

const fmt = (s: string) => new Date(s).toLocaleDateString("ko-KR", { month: "long", day: "numeric" });

export function WeeklySummary() {
  const getFn = useServerFn(getLatestWeeklySummary);
  const genFn = useServerFn(generateWeeklySummary);
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const runsFn = useServerFn(getSummaryRuns);
  const { data: runs = [] } = useQuery({ queryKey: ["summary-runs"], queryFn: () => runsFn() });
  const { data, isLoading } = useQuery({ queryKey: ["weekly-summary"], queryFn: () => getFn() });
  const stale = !data || Date.now() - new Date(data.created_at).getTime() > 7 * 24 * 3600 * 1000;

  const generate = async () => {
    setBusy(true);
    try {
      const r = await genFn();
      qc.setQueryData(["weekly-summary"], r);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "요약을 만들지 못했습니다.");
    } finally { setBusy(false); }
  };

  return (
    <div className="mt-6 border-t border-border pt-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-semibold text-foreground">주간 재고 변경 요약 (AI)</h3>
        <button onClick={generate} disabled={busy} className="rounded-md bg-primary px-3 py-1.5 text-xs text-primary-foreground disabled:opacity-60">
          {busy ? "요약 작성 중…" : data ? "새로 요약" : "요약 만들기"}
        </button>
      </div>
      {isLoading ? <p className="mt-2 text-sm text-muted-foreground">불러오는 중…</p> : data ? (
        <div className="mt-2 rounded-md border border-border bg-background p-3">
          <p className="text-xs text-muted-foreground">{fmt(data.period_start)} ~ {fmt(data.period_end)} · 변경 {data.change_count}건 · {data.is_automatic ? "자동 생성" : "직접 생성"}{stale && " · 일주일이 지나 새 요약을 권장합니다"}</p>
          <p className="mt-2 whitespace-pre-wrap text-sm text-foreground">{data.summary}</p>
        </div>
      ) : <p className="mt-2 text-sm text-muted-foreground">아직 요약이 없습니다. 매주 월요일 오전 9시에 자동으로 만들어지며, 지금 바로 만들 수도 있습니다.</p>}
      <div className="mt-3 rounded-md border border-border p-3">
        <p className="text-sm text-foreground">다음 자동 실행: <strong>{kst(nextWeeklyRun())}</strong> (매주 월요일 오전 9시)</p>
        <p className="mt-2 text-xs font-medium text-muted-foreground">최근 자동 실행 기록</p>
        {runs.length === 0 ? <p className="mt-1 text-xs text-muted-foreground">아직 자동 실행 기록이 없습니다.</p> : (
          <ul className="mt-1 space-y-1">
            {runs.map((r) => (
              <li key={r.ran_at} className="flex justify-between gap-2 text-xs text-foreground">
                <span>{kst(r.ran_at)}</span>
                <span className={r.result === "실패" ? "text-destructive" : "text-muted-foreground"}>{r.result}{r.change_count != null ? ` · 변경 ${r.change_count}건` : ""}{r.message ? ` · ${r.message}` : ""}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
