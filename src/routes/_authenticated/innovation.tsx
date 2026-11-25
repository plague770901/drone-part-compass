import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { checklist } from "@/lib/innovation-checklist";

export const Route = createFileRoute("/_authenticated/innovation")({
  head: () => ({
    meta: [
      { title: "혁신시제품 제출서류 체크리스트 | 주식회사 이디씨" },
      { name: "description", content: "혁신제품 지정 신청 제출서류 준비 현황 체크리스트" },
      { property: "og:title", content: "혁신시제품 제출서류 체크리스트" },
      { property: "og:description", content: "혁신제품 지정 신청 제출서류 준비 현황 체크리스트" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

type State = Record<string, { done: boolean; memo: string }>;
const KEY = "edc-innovation-checklist";

function Page() {
  const [type, setType] = useState<"공급자" | "수요자">("공급자");
  const [st, setSt] = useState<State>({});
  useEffect(() => {
    try { setSt(JSON.parse(localStorage.getItem(KEY) || "{}")); } catch { /* ignore */ }
  }, []);
  const update = (id: string, v: Partial<{ done: boolean; memo: string }>) => {
    setSt((s) => {
      const n = { ...s, [id]: { done: s[id]?.done ?? false, memo: s[id]?.memo ?? "", ...v } };
      localStorage.setItem(KEY, JSON.stringify(n));
      return n;
    });
  };
  const items = checklist.filter((c) => c.types.includes(type));
  const groups = useMemo(() => [...new Set(items.map((i) => i.group))], [items]);
  const done = items.filter((i) => st[i.id]?.done).length;

  const exportCsv = () => {
    const rows = [["구분", "서류", "비고", "준비", "메모"], ...items.map((i) => [i.group, i.name, i.note, st[i.id]?.done ? "완료" : "미비", st[i.id]?.memo ?? ""])];
    const csv = "\uFEFF" + rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `혁신시제품_제출서류_${type}제안형.csv`;
    a.click();
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-primary">4.6 혁신시제품 신청</p>
            <h1 className="mt-1 text-3xl font-bold text-foreground">제출서류 체크리스트</h1>
            <p className="mt-1 text-sm text-muted-foreground">일반 준비 항목입니다. 실제 제출서류는 최신 공고문으로 반드시 확인하세요.</p>
          </div>
          <Link to="/secretary" className="rounded-md border border-border px-3 py-1.5 text-sm text-foreground hover:bg-accent">경영비서 메뉴로</Link>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {(["공급자", "수요자"] as const).map((t) => (
            <button key={t} onClick={() => setType(t)} className={`rounded-md px-3 py-1.5 text-sm ${type === t ? "bg-primary text-primary-foreground" : "border border-border text-foreground"}`}>{t}제안형</button>
          ))}
          <span className="ml-auto text-sm text-foreground">준비 완료 <b>{done}</b> / {items.length}</span>
          <button onClick={exportCsv} className="rounded-md border border-border px-3 py-1.5 text-sm text-foreground hover:bg-accent">엑셀(CSV) 내려받기</button>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded bg-muted"><div className="h-full bg-primary" style={{ width: `${(done / items.length) * 100}%` }} /></div>
        {groups.map((g) => (
          <section key={g} className="mt-6">
            <h2 className="font-semibold text-foreground">{g}</h2>
            <ul className="mt-2 divide-y divide-border rounded-lg border border-border bg-card">
              {items.filter((i) => i.group === g).map((i) => (
                <li key={i.id} className="flex flex-wrap items-center gap-3 p-3">
                  <input type="checkbox" aria-label={i.name} checked={st[i.id]?.done ?? false} onChange={(e) => update(i.id, { done: e.target.checked })} className="h-4 w-4 accent-primary" />
                  <div className="min-w-48 flex-1">
                    <p className={`text-sm font-medium ${st[i.id]?.done ? "text-muted-foreground line-through" : "text-foreground"}`}>{i.name}</p>
                    <p className="text-xs text-muted-foreground">{i.note}</p>
                  </div>
                  <input value={st[i.id]?.memo ?? ""} onChange={(e) => update(i.id, { memo: e.target.value })} placeholder="메모 (발급일·담당자 등)" className="w-full rounded-md border border-input bg-background px-2 py-1 text-sm text-foreground sm:w-56" />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
