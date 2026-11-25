import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Box, Fan, BatteryFull, Cpu, Radio, Compass, Camera, Puzzle, Cable, Gamepad2, Wrench, type LucideIcon } from "lucide-react";
import { loadAllPhotos, savePhoto, deletePhoto, resizeImage } from "@/lib/photo-store";
import propellerPhoto from "@/assets/propeller_black_box.jpg.asset.json";
import p0414 from "@/assets/propeller_max0414_white.jpg.asset.json";
import p0415 from "@/assets/propeller_max0415_orange.jpg.asset.json";
import p0416 from "@/assets/propeller_max0416_green.jpg.asset.json";
import p3011 from "@/assets/propeller_3011_cw_ccw.jpg.asset.json";
import partsData from "@/data/parts.json";

type Part = {
  id: string; cat: string; name: string; model: string; need: string; spec: string;
  qty: string; unit: string; stock: number; price: number; compat: string; kw: string; loc: string; type: string;
};
const parts = partsData as Part[];
const cats = Array.from(new Set(parts.map((p) => p.cat)));
const needs = Array.from(new Set(parts.map((p) => p.need)));
const builtInPhotos: Record<string, string> = {
  "DP-007-01": p0414.url, "DP-007-02": p0415.url, "DP-007-03": p0416.url,
  "DP-007-04": propellerPhoto.url, "DP-007-05": p3011.url,
};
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

const catIcon: Record<string, LucideIcon> = {
  기체: Box, 추진: Fan, 전원: BatteryFull, 제어: Cpu, 통신: Radio, 항법: Compass,
  영상: Camera, 확장: Puzzle, 조립: Cable, 지상장비: Gamepad2, 공구: Wrench,
};
function PartPhoto({ p, big, onClick, src }: { p: Part; big?: boolean; onClick?: () => void; src?: string | undefined }) {
  const Icon = catIcon[p.cat] ?? Box;
  if (src) return (
    <button type="button" onClick={onClick} className={`mb-2 block w-full overflow-hidden rounded-md bg-muted ${big ? "h-56" : "h-32"}`}>
      <img src={src} alt={`${p.name} ${p.model} 사진`} className="h-full w-full object-contain" />
    </button>
  );
  return (
    <button type="button" onClick={onClick} className={`mb-2 flex w-full flex-col items-center justify-center gap-1 rounded-md bg-muted text-primary ${big ? "h-40" : "h-24"}`}>
      <Icon className={big ? "h-14 w-14" : "h-9 w-9"} strokeWidth={1.5} />
      <span className="font-mono text-xs text-muted-foreground">{p.spec.split(",")[0]}</span>
    </button>
  );
}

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
  const [stocks, setStocks] = useState<Record<string, number>>({});
  useEffect(() => { try { setStocks(JSON.parse(localStorage.getItem("drone-stocks") || "{}")); } catch {} }, []);
  const [photos, setPhotos] = useState<Record<string, string>>({});
  useEffect(() => { loadAllPhotos().then(setPhotos).catch(() => {}); }, []);
  const photoOf = (p: Part) => (p.id in photos ? photos[p.id] : builtInPhotos[p.id]) || undefined;
  const uploadPhoto = async (id: string, file?: File) => {
    if (!file) return;
    try { const d = await resizeImage(file); await savePhoto(id, d); setPhotos((x) => ({ ...x, [id]: d })); }
    catch { alert("사진을 불러오지 못했습니다. JPG/PNG 파일을 선택해 주세요."); }
  };
  const removePhoto = async (id: string) => {
    if (!confirm("이 부품 사진을 삭제할까요?")) return;
    if (builtInPhotos[id]) { await savePhoto(id, ""); setPhotos((x) => ({ ...x, [id]: "" })); }
    else { await deletePhoto(id); setPhotos((x) => { const c = { ...x }; delete c[id]; return c; }); }
  };
  const stockOf = (p: Part) => stocks[p.id] ?? p.stock;
  const recordStock = (id: string, n: number) => setStocks((s) => {
    const c = { ...s, [id]: Math.max(0, n) }; localStorage.setItem("drone-stocks", JSON.stringify(c)); return c;
  });
  const alternatives = (p: Part) => parts.filter((x) => x.type === p.type && x.id !== p.id && stockOf(x) > 0);
  const exact = useMemo(() => {
    const t = q.trim().toUpperCase().replace(/\s+/g, "");
    if (t.length < 3) return null;
    return parts.find((p) => p.model.toUpperCase() === t || p.id.toUpperCase() === t || p.model.toUpperCase().endsWith(t)) ?? null;
  }, [q]);

  const filtered = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return parts.filter((p) => {
      if (cat && p.cat !== cat) return false;
      if (need && p.need !== need) return false;
      if (inStock && stockOf(p) <= 0) return false;
      const hay = `${p.id} ${p.name} ${p.model} ${p.spec} ${p.kw} ${p.cat}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }, [q, cat, need, inStock, stocks]);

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
            placeholder="모델 번호(예: 001-03, DEMO-010-02) 또는 부품명·규격·키워드"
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
          {exact && (
            <button onClick={() => setOpen(exact)} className="mb-4 w-full rounded-lg border-2 border-primary bg-card p-4 text-left">
              <p className="text-xs text-primary">모델 바로 찾기 — 눌러서 재고 확인</p>
              <p className="font-semibold text-foreground">{exact.model} · {exact.name}</p>
              <p className="text-sm text-muted-foreground">{exact.spec} · 위치 {exact.loc} · 재고 {stockOf(exact)}{exact.unit}</p>
            </button>
          )}
          <p className="mb-3 text-sm text-muted-foreground">검색 결과 {filtered.length}개</p>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((p) => (
              <article key={p.id} className="flex flex-col rounded-lg border border-border bg-card p-4">
                <PartPhoto p={p} src={photoOf(p)} onClick={() => setOpen(p)} />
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
                    <p className={`text-xs ${stockOf(p) > 0 ? "text-muted-foreground" : "text-destructive"}`}>
                      {stockOf(p) > 0 ? `재고 ${stockOf(p)}${p.unit} · ${p.loc}` : `재고 없음 · 대체 ${alternatives(p).length}개`}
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
            <PartPhoto p={open} big src={photoOf(open)} />
            <div className="flex flex-wrap gap-2">
              <label className="cursor-pointer rounded-md border border-border px-3 py-1.5 text-sm text-foreground hover:bg-accent">
                {photoOf(open) ? "사진 교체" : "사진 올리기"}
                <input type="file" accept="image/*" className="sr-only" aria-label="부품 사진 파일"
                  onChange={(e) => { uploadPhoto(open.id, e.target.files?.[0]); e.target.value = ""; }} />
              </label>
              {photoOf(open) && <button onClick={() => removePhoto(open.id)} className="rounded-md border border-destructive px-3 py-1.5 text-sm text-destructive">사진 삭제</button>}
            </div>
            <p className="mt-3 text-xs text-muted-foreground">{open.id} · {open.cat} · {open.need}</p>
            <h2 className="mt-1 text-xl font-bold text-foreground">{open.name}</h2>
            <p className="font-mono text-sm text-muted-foreground">{open.model}</p>
            <dl className="mt-4 grid grid-cols-[100px_1fr] gap-y-2 text-sm">
              <dt className="text-muted-foreground">규격</dt><dd className="text-foreground">{open.spec}</dd>
              <dt className="text-muted-foreground">조립 수량</dt><dd className="text-foreground">{open.qty} {open.unit}</dd>
              <dt className="text-muted-foreground">단가</dt><dd className="text-foreground">{won(open.price)}</dd>
              <dt className="text-muted-foreground">보관 위치</dt><dd className="text-foreground">{open.loc}</dd>
              <dt className="text-muted-foreground">호환 확인</dt><dd className="text-foreground">{open.compat}</dd>
            </dl>
            <div className="mt-4 rounded-lg bg-secondary p-3">
              <p className="text-sm font-semibold text-secondary-foreground">재고 확인 · 보관 위치 {open.loc}</p>
              <p className="text-xs text-muted-foreground">선반에서 실제 개수를 세고 숫자를 기록하세요. 없으면 0.</p>
              <div className="mt-2 flex items-center gap-2">
                <button className="h-9 w-9 rounded border border-border bg-card" onClick={() => recordStock(open.id, stockOf(open) - 1)}>−</button>
                <input type="number" min={0} value={stockOf(open)} onChange={(e) => recordStock(open.id, Number(e.target.value) || 0)}
                  className="h-9 w-20 rounded border border-input bg-card text-center text-foreground" aria-label="재고 수량" />
                <button className="h-9 w-9 rounded border border-border bg-card" onClick={() => recordStock(open.id, stockOf(open) + 1)}>+</button>
                <span className="text-sm text-foreground">{open.unit}</span>
                <button className="ml-auto rounded border border-destructive px-2 py-1 text-xs text-destructive" onClick={() => recordStock(open.id, 0)}>없음</button>
              </div>
              {stockOf(open) === 0 && (
                <div className="mt-3">
                  <p className="text-sm font-semibold text-destructive">재고 없음 → 대체 가능한 부품 (재고 있음)</p>
                  {alternatives(open).length === 0 ? <p className="text-xs text-muted-foreground">같은 종류 중 재고 있는 모델이 없습니다.</p> : (
                    <ul className="mt-1 space-y-1">
                      {alternatives(open).map((p) => (
                        <li key={p.id}><button onClick={() => setOpen(p)} className="w-full rounded border border-border bg-card px-2 py-1 text-left text-xs text-foreground hover:bg-accent">
                          {p.model} · {p.spec} · 재고 {stockOf(p)} · {p.loc}</button></li>
                      ))}
                    </ul>
                  )}
                  <p className="mt-1 text-xs text-muted-foreground">규격이 달라 호환 확인 필요: {open.compat}</p>
                </div>
              )}
            </div>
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
