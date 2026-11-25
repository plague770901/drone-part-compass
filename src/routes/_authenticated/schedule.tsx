import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { alertLevel, dLabel, todayKST, type Alert } from "@/lib/task-deadline";

const CATEGORIES = ["입찰·조달", "지원사업·R&D", "세금·회계", "급여·인사", "납품·배송", "발주·구매", "생산·조립", "임대·A/S", "회의·출장", "기타"];
const PRIORITIES = ["긴급", "높음", "보통", "낮음"] as const;
const STATUSES = ["대기", "진행", "완료", "지연", "보류"] as const;

type Task = {
  id: string; title: string; category: string; assignee: string | null; priority: string;
  start_date: string | null; due_date: string; status: string; next_action: string | null; note: string | null; created_by: string;
};
type Draft = Omit<Task, "id" | "created_by">;
const empty = (today: string): Draft => ({ title: "", category: "기타", assignee: "", priority: "보통", start_date: today, due_date: today, status: "대기", next_action: "", note: "" });

export const Route = createFileRoute("/_authenticated/schedule")({
  head: () => ({
    meta: [
      { title: "일정·마감 관리 | EDC AI 경영비서" },
      { name: "description", content: "입찰·지원사업·세금·납품 등 회사 업무의 마감일과 담당자, 진행 상태를 함께 관리합니다." },
      { property: "og:title", content: "일정·마감 관리 | EDC AI 경영비서" },
      { property: "og:description", content: "입찰·지원사업·세금·납품 등 회사 업무의 마감일과 담당자, 진행 상태를 함께 관리합니다." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SchedulePage,
});

const alertStyle: Record<Alert, string> = {
  "기한 초과": "bg-destructive text-destructive-foreground",
  "오늘 마감": "bg-destructive/80 text-destructive-foreground",
  "임박": "bg-primary text-primary-foreground",
  "여유": "bg-secondary text-secondary-foreground",
  "완료": "border border-border text-muted-foreground",
};

function SchedulePage() {
  const qc = useQueryClient();
  const today = todayKST();
  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ["work-tasks"],
    queryFn: async () => {
      const { data, error } = await supabase.from("work_tasks").select("*").order("due_date");
      if (error) throw new Error("업무 목록을 불러오지 못했습니다.");
      return data as Task[];
    },
  });
  const [editing, setEditing] = useState<{ id: string | null; draft: Draft } | null>(null);
  const [cat, setCat] = useState("전체");
  const [showDone, setShowDone] = useState(false);
  const [q, setQ] = useState("");

  const counts = useMemo(() => {
    const c: Record<Alert, number> = { "기한 초과": 0, "오늘 마감": 0, "임박": 0, "여유": 0, "완료": 0 };
    tasks.forEach((t) => c[alertLevel(t.due_date, today, t.status)]++);
    return c;
  }, [tasks, today]);

  const shown = tasks.filter((t) =>
    (cat === "전체" || t.category === cat) && (showDone || t.status !== "완료") &&
    (!q || `${t.title} ${t.assignee ?? ""} ${t.next_action ?? ""}`.includes(q)));

  const save = async () => {
    if (!editing) return;
    const d = editing.draft;
    if (!d.title.trim() || !d.due_date) { toast.error("업무명과 마감일을 입력해 주세요."); return; }
    if (d.start_date && d.start_date > d.due_date) { toast.error("시작일이 마감일보다 늦습니다."); return; }
    const row = { ...d, title: d.title.trim(), assignee: d.assignee || null, next_action: d.next_action || null, note: d.note || null, start_date: d.start_date || null, updated_at: new Date().toISOString() };
    const { error } = editing.id
      ? await supabase.from("work_tasks").update(row).eq("id", editing.id)
      : await supabase.from("work_tasks").insert(row);
    if (error) { toast.error("저장하지 못했습니다."); return; }
    toast.success("저장했습니다.");
    setEditing(null);
    void qc.invalidateQueries({ queryKey: ["work-tasks"] });
  };
  const setStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("work_tasks").update({ status, updated_at: new Date().toISOString() }).eq("id", id);
    if (error) toast.error("상태를 바꾸지 못했습니다.");
    void qc.invalidateQueries({ queryKey: ["work-tasks"] });
  };
  const remove = async (id: string) => {
    if (!confirm("이 업무를 삭제할까요?")) return;
    const { error, count } = await supabase.from("work_tasks").delete({ count: "exact" }).eq("id", id);
    if (error || !count) toast.error("삭제는 등록한 본인 또는 관리자만 할 수 있습니다.");
    setEditing(null);
    void qc.invalidateQueries({ queryKey: ["work-tasks"] });
  };
  const exportCsv = () => {
    const head = ["분류", "업무명", "담당자", "우선순위", "시작일", "마감일", "D-day", "상태", "다음 조치", "메모"];
    const rows = shown.map((t) => [t.category, t.title, t.assignee ?? "", t.priority, t.start_date ?? "", t.due_date, dLabel(t.due_date, today), t.status, t.next_action ?? "", t.note ?? ""]);
    const csv = "\uFEFF" + [head, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = `일정마감관리_${today}_v1.csv`;
    a.click();
  };

  const field = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground";
  const upd = (k: keyof Draft, v: string) => setEditing((e) => e && { ...e, draft: { ...e.draft, [k]: v } });

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-primary">EDC AI Secretary · 4.13</p>
            <h1 className="mt-1 text-3xl font-bold text-foreground">일정·마감 관리</h1>
            <p className="mt-1 text-sm text-muted-foreground">오늘 {today} · 한국 시간 기준</p>
          </div>
          <div className="flex gap-2">
            <Link to="/secretary" className="rounded-md border border-border px-3 py-1.5 text-sm text-foreground hover:bg-accent">경영비서 메뉴</Link>
            <button onClick={exportCsv} className="rounded-md border border-border px-3 py-1.5 text-sm text-foreground hover:bg-accent">엑셀(CSV) 내려받기</button>
            <button onClick={() => setEditing({ id: null, draft: empty(today) })} className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground">업무 추가</button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {(Object.keys(counts) as Alert[]).map((k) => (
            <div key={k} className="rounded-lg border border-border bg-card p-3">
              <p className="text-xs text-muted-foreground">{k}</p>
              <p className="mt-1 text-2xl font-bold text-foreground">{counts[k]}<span className="ml-1 text-sm font-normal text-muted-foreground">건</span></p>
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="업무명·담당자·다음 조치 검색" className="min-w-0 flex-1 rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground" />
          <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="분류" className="rounded-md border border-input bg-card px-2 py-2 text-sm text-foreground">
            <option>전체</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <label className="flex items-center gap-1.5 text-sm text-foreground"><input type="checkbox" checked={showDone} onChange={(e) => setShowDone(e.target.checked)} />완료 포함</label>
        </div>

        <div className="mt-4 overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-muted text-left text-xs text-muted-foreground">
              <tr><th className="p-3">마감</th><th className="p-3">업무</th><th className="p-3">담당자</th><th className="p-3">우선순위</th><th className="p-3">상태</th><th className="p-3">다음 조치</th></tr>
            </thead>
            <tbody>
              {isLoading ? <tr><td colSpan={6} className="p-6 text-center text-muted-foreground">불러오는 중…</td></tr> :
                shown.length === 0 ? <tr><td colSpan={6} className="p-6 text-center text-muted-foreground">표시할 업무가 없습니다. "업무 추가"로 첫 마감을 등록해 보세요.</td></tr> :
                shown.map((t) => {
                  const a = alertLevel(t.due_date, today, t.status);
                  return (
                    <tr key={t.id} className="border-t border-border">
                      <td className="p-3 whitespace-nowrap"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${alertStyle[a]}`}>{t.status === "완료" ? "완료" : dLabel(t.due_date, today)}</span><div className="mt-1 text-xs text-muted-foreground">{t.due_date}</div></td>
                      <td className="p-3"><button onClick={() => setEditing({ id: t.id, draft: { ...t, assignee: t.assignee ?? "", next_action: t.next_action ?? "", note: t.note ?? "", start_date: t.start_date ?? "" } })} className="text-left font-medium text-foreground hover:text-primary">{t.title}</button><div className="text-xs text-muted-foreground">{t.category}</div></td>
                      <td className="p-3 text-foreground">{t.assignee || "-"}</td>
                      <td className="p-3 text-foreground">{t.priority}</td>
                      <td className="p-3"><select aria-label={`${t.title} 상태`} value={t.status} onChange={(e) => void setStatus(t.id, e.target.value)} className="rounded border border-input bg-background px-2 py-1 text-sm text-foreground">{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></td>
                      <td className="p-3 text-muted-foreground">{t.next_action || "-"}</td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4" onClick={() => setEditing(null)}>
          <section role="dialog" aria-label="업무 편집" className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg bg-card p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-foreground">{editing.id ? "업무 수정" : "업무 추가"}</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <label className="col-span-2 text-sm text-foreground">업무명 *<input className={field} value={editing.draft.title} onChange={(e) => upd("title", e.target.value)} maxLength={200} /></label>
              <label className="text-sm text-foreground">분류<select className={field} value={editing.draft.category} onChange={(e) => upd("category", e.target.value)}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
              <label className="text-sm text-foreground">담당자<input className={field} value={editing.draft.assignee ?? ""} onChange={(e) => upd("assignee", e.target.value)} /></label>
              <label className="text-sm text-foreground">시작일<input type="date" className={field} value={editing.draft.start_date ?? ""} onChange={(e) => upd("start_date", e.target.value)} /></label>
              <label className="text-sm text-foreground">마감일 *<input type="date" className={field} value={editing.draft.due_date} onChange={(e) => upd("due_date", e.target.value)} /></label>
              <label className="text-sm text-foreground">우선순위<select className={field} value={editing.draft.priority} onChange={(e) => upd("priority", e.target.value)}>{PRIORITIES.map((c) => <option key={c}>{c}</option>)}</select></label>
              <label className="text-sm text-foreground">상태<select className={field} value={editing.draft.status} onChange={(e) => upd("status", e.target.value)}>{STATUSES.map((c) => <option key={c}>{c}</option>)}</select></label>
              <label className="col-span-2 text-sm text-foreground">다음 조치<input className={field} value={editing.draft.next_action ?? ""} onChange={(e) => upd("next_action", e.target.value)} /></label>
              <label className="col-span-2 text-sm text-foreground">메모<textarea className={field} rows={3} value={editing.draft.note ?? ""} onChange={(e) => upd("note", e.target.value)} /></label>
            </div>
            <div className="mt-5 flex justify-between gap-2">
              {editing.id ? <button onClick={() => void remove(editing.id!)} className="rounded-md border border-destructive px-3 py-2 text-sm text-destructive">삭제</button> : <span />}
              <div className="flex gap-2">
                <button onClick={() => setEditing(null)} className="rounded-md border border-border px-4 py-2 text-sm text-foreground">취소</button>
                <button onClick={() => void save()} className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground">저장</button>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
