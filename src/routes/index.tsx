import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import partsData from "@/data/parts.json";

type Part = {
  id: string; cat: string; name: string; model: string; need: string; spec: string;
  qty: string; unit: string; stock: number; price: number; compat: string; kw: string; loc: string; type: string;
};
const parts = partsData as Part[];
const cats = Array.from(new Set(parts.map((p) => p.cat)));
const needs = Array.from(new Set(parts.map((p) => p.need)));
const won = (n: number) => n.toLocaleString("ko-KR") + "원";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "드론 부품 찾기 — 조립 부품 255종 검색" },
      { name: "description", content: "드론 조립에 필요한 부품을 카테고리·필요 구분·키워드로 쉽게 찾고 조립 목록을 만드세요." },
      { property: "og:title", content: "드론 부품 찾기" },
      { property: "og:description", content: "드론 조립 부품 255종을 쉽게 검색하고 조립 목록을 만드세요." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick}
      className={`rounded-full border px-3 py-1 text-sm transition-colors ${active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:bg-accent"}`}>
      {children}
    </button>
  );
}

function Index() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string | null>(null);
  const [need, setNeed] = useState<string | null>(null);
  const [inStock, setInStock] = useState(false);
  const [open, setOpen] = useState<Part | null>(null);
  const [list, setList] = useState<Record<string, number>>({});

  const filtered = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return parts.filter((p) => {
      if (cat && p.cat !== cat) return false;
      if (need && p.need !== need) return false;
      if (inStock && p.stock <= 0) return false;
      const hay = `${p.id} ${p.name} ${p.model} ${p.spec} ${p.kw} ${p.cat}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }, [q, cat, need, inStock]);

  const listItems = parts.filter((p) => list[p.id]);
  const total = listItems.reduce((s, p) => s + p.price * (list[p.id] ?? 0), 0);
  const add = (id: string) => setList((l) => ({ ...l, [id]: (l[id] ?? 0) + 1 }));
  const setCount = (id: string, n: number) =>
    setList((l) => { const c = { ...l }; if (n <= 0) delete c[id]; else c[id] = n; return c; });

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-6">
          <p className="font-mono text-xs uppercase tracking-widest text-primary">Drone Parts Finder</p>
          <h1 className="mt-1 text-3xl font-bold text-foreground">드론 부품 찾기</h1>
          <p className="mt-1 text-sm text-muted-foreground">부품 {parts.length}종 · 모든 모델·규격·단가는 시연용 가상 데이터이며 호환성을 보증하지 않습니다.</p>
          <input value={q} onChange={(e) => setQ(e.target.value)} autoFocus
            placeholder="부품명, 규격, 키워드로 검색 (예: 모터 2306, 배터리 4S, frame)"
            className="mt-4 w-full rounded-lg border border-input bg-background px-4 py-3 text-base text-foreground outline-none focus:ring-2 focus:ring-ring" />
          <div className="mt-3 flex flex-wrap gap-2">
            <Chip active={!cat} onClick={() => setCat(null)}>전체</Chip>
            {cats.map((c) => <Chip key={c} active={cat === c} onClick={() => setCat(cat === c ? null : c)}>{c}</Chip>)}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="text-xs text-muted-foreground">필요 구분</span>
            {needs.map((n) => <Chip key={n} active={need === n} onClick={() => setNeed(need === n ? null : n)}>{n}</Chip>)}
            <label className="ml-2 flex items-center gap-1 text-sm text-foreground">
              <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} /> 재고 있는 것만
            </label>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[1fr_340px]">
        <section>
          <p className="mb-3 text-sm text-muted-foreground">검색 결과 {filtered.length}개</p>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((p) => (
              <article key={p.id} className="flex flex-col rounded-lg border border-border bg-card p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="rounded bg-secondary px-2 py-0.5 text-secondary-foreground">{p.cat}</span>
                  <span className={p.need === "필수" ? "font-semibold text-primary" : "text-muted-foreground"}>{p.need}</span>
                </div>
                <button onClick={() => setOpen(p)} className="mt-2 text-left">
                  <h2 className="font-semibold text-foreground hover:underline">{p.name}</h2>
                  <p className="font-mono text-xs text-muted-foreground">{p.model}</p>
                  <p className="mt-1 text-sm text-foreground">{p.spec}</p>
                </button>
                <div className="mt-auto flex items-end justify-between pt-3">
                  <div>
                    <p className="font-semibold text-foreground">{won(p.price)}</p>
                    <p className={`text-xs ${p.stock > 0 ? "text-muted-foreground" : "text-destructive"}`}>
                      {p.stock > 0 ? `재고 ${p.stock}${p.unit} · ${p.loc}` : "재고 없음"}
                    </p>
                  </div>
                  <button onClick={() => add(p.id)} className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground hover:bg-primary/90">
                    {list[p.id] ? `담김 ${list[p.id]}` : "담기"}
                  </button>
                </div>
              </article>
            ))}
          </div>
          {filtered.length === 0 && <p className="py-16 text-center text-muted-foreground">조건에 맞는 부품이 없습니다.</p>}
        </section>

        <aside className="h-fit rounded-lg border border-border bg-card p-4 lg:sticky lg:top-4">
          <h2 className="font-semibold text-foreground">내 조립 목록</h2>
          {listItems.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">부품의 '담기'를 눌러 조립 목록을 만드세요.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {listItems.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-2 text-sm">
                  <div className="min-w-0">
                    <p className="truncate text-foreground">{p.name}</p>
                    <p className="font-mono text-xs text-muted-foreground">{p.model}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button className="h-6 w-6 rounded border border-border" onClick={() => setCount(p.id, (list[p.id] ?? 0) - 1)}>−</button>
                    <span className="w-6 text-center">{list[p.id]}</span>
                    <button className="h-6 w-6 rounded border border-border" onClick={() => setCount(p.id, (list[p.id] ?? 0) + 1)}>+</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 border-t border-border pt-3">
            <p className="flex justify-between font-semibold text-foreground"><span>합계</span><span>{won(total)}</span></p>
            <p className="mt-2 text-xs text-muted-foreground">필수 부품 유형 중 아직 담지 않은 것:</p>
            <p className="text-xs text-foreground">
              {Array.from(new Set(parts.filter((p) => p.need === "필수").map((p) => p.type)))
                .filter((t) => !listItems.some((p) => p.type === t))
                .map((t) => parts.find((p) => p.type === t)?.name).join(", ") || "모두 담았습니다 ✓"}
            </p>
            {listItems.length > 0 && <button onClick={() => setList({})} className="mt-3 text-xs text-destructive">목록 비우기</button>}
          </div>
        </aside>
      </main>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4" onClick={() => setOpen(null)}>
          <div className="w-full max-w-lg rounded-lg bg-card p-6" onClick={(e) => e.stopPropagation()}>
            <p className="text-xs text-muted-foreground">{open.id} · {open.cat} · {open.need}</p>
            <h2 className="mt-1 text-xl font-bold text-foreground">{open.name}</h2>
            <p className="font-mono text-sm text-muted-foreground">{open.model}</p>
            <dl className="mt-4 grid grid-cols-[100px_1fr] gap-y-2 text-sm">
              <dt className="text-muted-foreground">규격</dt><dd className="text-foreground">{open.spec}</dd>
              <dt className="text-muted-foreground">조립 수량</dt><dd className="text-foreground">{open.qty} {open.unit}</dd>
              <dt className="text-muted-foreground">단가</dt><dd className="text-foreground">{won(open.price)}</dd>
              <dt className="text-muted-foreground">재고</dt><dd className="text-foreground">{open.stock} {open.unit}</dd>
              <dt className="text-muted-foreground">보관 위치</dt><dd className="text-foreground">{open.loc}</dd>
              <dt className="text-muted-foreground">호환 확인</dt><dd className="text-foreground">{open.compat}</dd>
            </dl>
            <p className="mt-4 text-xs text-muted-foreground">같은 종류의 다른 모델</p>
            <div className="mt-1 flex flex-wrap gap-1">
              {parts.filter((p) => p.type === open.type && p.id !== open.id).map((p) => (
                <button key={p.id} onClick={() => setOpen(p)} className="rounded border border-border px-2 py-1 text-xs text-foreground hover:bg-accent">{p.spec}</button>
              ))}
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setOpen(null)} className="rounded-md border border-border px-4 py-2 text-sm text-foreground">닫기</button>
              <button onClick={() => { add(open.id); setOpen(null); }} className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground">조립 목록에 담기</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
