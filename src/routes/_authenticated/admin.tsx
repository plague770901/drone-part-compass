import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useRef, useState } from "react";
import { Box, Fan, BatteryFull, Cpu, Radio, Compass, Camera, Puzzle, Cable, Gamepad2, Wrench, Cloud, LogOut, Users, Store, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { loadAllPhotos, resizeImage } from "@/lib/photo-store";
import { inventoryQueryOptions } from "@/lib/inventory-query";
import { importLocalStocks, saveSharedPhoto, saveSharedStock, updateEmployeeRole, updateMyProfile } from "@/lib/inventory.functions";
import { WeeklySummary } from "@/components/WeeklySummary";
import { Button } from "@/components/ui/button";
import { canManageMembers, isValidStockQuantity } from "@/lib/permissions";
import { supabase } from "@/integrations/supabase/client";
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
type StockValue = { quantity: number; updatedAt: string };
type StockMap = Record<string, StockValue>;

const parts = partsData as Part[];
const cats = Array.from(new Set(parts.map((p) => p.cat)));
const needs = Array.from(new Set(parts.map((p) => p.need)));
const builtInPhotos: Record<string, string> = {
  "DP-007-01": p0414.url, "DP-007-02": p0415.url, "DP-007-03": p0416.url,
  "DP-007-04": propellerPhoto.url, "DP-007-05": p3011.url,
};
const won = (n: number) => n.toLocaleString("ko-KR") + "원";

export const Route = createFileRoute("/_authenticated/admin")({
  loader: ({ context }) => context.queryClient.ensureQueryData(inventoryQueryOptions),
  head: () => ({
    meta: [
      { title: "EDC 드론 부품 재고·사진 공동 관리" },
      { name: "description", content: "255종 드론 부품을 검색하고 여러 기기에서 재고 수량과 실제 사진을 함께 관리합니다." },
      { property: "og:title", content: "EDC 드론 부품 재고·사진 공동 관리" },
      { property: "og:description", content: "직원들이 같은 재고 수량과 부품 사진을 여러 기기에서 확인하고 수정합니다." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: InventoryPage,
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
    <button type="button" onClick={onClick}
      className={`rounded-full border px-3 py-1 text-sm transition-colors ${active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:bg-accent"}`}>
      {children}
    </button>
  );
}

function InventoryPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = Route.useRouteContext();
  const { data } = useSuspenseQuery(inventoryQueryOptions);
  const saveStockFn = useServerFn(saveSharedStock);
  const importStocksFn = useServerFn(importLocalStocks);
  const savePhotoFn = useServerFn(saveSharedPhoto);
  const updateProfileFn = useServerFn(updateMyProfile);
  const updateRoleFn = useServerFn(updateEmployeeRole);

  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string | null>(null);
  const [need, setNeed] = useState<string | null>(null);
  const [inStock, setInStock] = useState(false);
  const [open, setOpen] = useState<Part | null>(null);
  const [list, setList] = useState<Record<string, number>>({});
  const [stocks, setStocks] = useState<StockMap>({});
  const [syncState, setSyncState] = useState<"saved" | "saving" | "error">("saved");
  const [photoBusy, setPhotoBusy] = useState<string | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [displayName, setDisplayName] = useState(data.profile.displayName);
  const [localStocks, setLocalStocks] = useState<Record<string, number>>({});
  const [localPhotos, setLocalPhotos] = useState<Record<string, string>>({});
  const [importing, setImporting] = useState(false);
  const [importDone, setImportDone] = useState(false);
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const refresh = () => queryClient.invalidateQueries({ queryKey: inventoryQueryOptions.queryKey });

  useEffect(() => {
    const next: StockMap = {};
    for (const row of data.stocks) next[row.part_id] = { quantity: row.quantity, updatedAt: row.updated_at };
    setStocks(next);
  }, [data.stocks]);
  useEffect(() => setDisplayName(data.profile.displayName), [data.profile.displayName]);
  useEffect(() => {
    try { setLocalStocks(JSON.parse(localStorage.getItem("drone-stocks") || "{}")); } catch { setLocalStocks({}); }
    loadAllPhotos().then(setLocalPhotos).catch(() => setLocalPhotos({}));
  }, []);
  useEffect(() => () => { Object.values(timers.current).forEach(clearTimeout); }, []);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const scheduleRefresh = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => { void refresh(); }, 250);
    };
    const channel = supabase.channel(`inventory-${crypto.randomUUID()}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "part_inventory" }, scheduleRefresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "part_photos" }, scheduleRefresh)
      .subscribe();
    return () => {
      if (timer) clearTimeout(timer);
      void supabase.removeChannel(channel);
    };
  }, [queryClient]);

  const photoMap = useMemo(() => new Map(data.photos.map((photo) => [photo.partId, photo])), [data.photos]);
  const photoOf = (p: Part) => {
    const shared = photoMap.get(p.id);
    if (shared) return shared.isRemoved ? undefined : shared.url ?? undefined;
    return builtInPhotos[p.id];
  };
  const stockOf = (p: Part) => stocks[p.id]?.quantity ?? p.stock;

  const persistStock = async (id: string, quantity: number) => {
    setSyncState("saving");
    try {
      await saveStockFn({ data: { partId: id, quantity } });
      setSyncState("saved");
      await refresh();
    } catch (error) {
      setSyncState("error");
      toast.error(error instanceof Error ? error.message : "재고 저장에 실패했습니다.");
      await refresh();
    }
  };
  const recordStock = (id: string, value: number) => {
    const quantity = Math.min(1_000_000, Math.max(0, Math.trunc(value) || 0));
    setStocks((current) => ({ ...current, [id]: { quantity, updatedAt: new Date().toISOString() } }));
    if (timers.current[id]) clearTimeout(timers.current[id]);
    setSyncState("saving");
    timers.current[id] = setTimeout(() => { void persistStock(id, quantity); }, 400);
  };

  const uploadPhotoData = async (id: string, dataUrl: string) => {
    const blob = await (await fetch(dataUrl)).blob();
    const path = `${user.id}/${id}-${crypto.randomUUID()}.jpg`;
    const { error } = await supabase.storage.from("part-photos").upload(path, blob, { contentType: "image/jpeg" });
    if (error) throw new Error("사진 파일을 올리지 못했습니다.");
    try {
      await savePhotoFn({ data: { partId: id, storagePath: path, isRemoved: false } });
    } catch (error) {
      await supabase.storage.from("part-photos").remove([path]);
      throw error;
    }
  };
  const uploadPhoto = async (id: string, file?: File) => {
    if (!file) return;
    setPhotoBusy(id);
    try {
      const dataUrl = await resizeImage(file);
      await uploadPhotoData(id, dataUrl);
      await refresh();
      toast.success("사진을 모든 기기에 공유했습니다.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "사진을 불러오지 못했습니다. JPG/PNG 파일을 선택해 주세요.");
    } finally { setPhotoBusy(null); }
  };
  const removePhoto = async (id: string) => {
    if (!confirm("모든 기기에서 이 부품 사진을 삭제할까요?")) return;
    setPhotoBusy(id);
    try {
      await savePhotoFn({ data: { partId: id, storagePath: null, isRemoved: true } });
      await refresh();
      toast.success("사진을 삭제했습니다.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "사진을 삭제하지 못했습니다."); }
    finally { setPhotoBusy(null); }
  };

  const localCount = Object.keys(localStocks).length + Object.keys(localPhotos).length;
  const importLocalData = async () => {
    if (!confirm(`이 기기의 기존 재고·사진 ${localCount}건을 공동 저장소로 가져올까요? 같은 부품의 현재 공동 자료는 이 기기 자료로 바뀝니다.`)) return;
    setImporting(true);
    try {
      const entries = Object.entries(localStocks)
        .filter(([id, quantity]) => /^DP-\d{3}-\d{2}$/.test(id) && isValidStockQuantity(quantity))
        .map(([partId, quantity]) => ({ partId, quantity }));
      if (entries.length) await importStocksFn({ data: { entries } });
      for (const [id, dataUrl] of Object.entries(localPhotos)) {
        if (!/^DP-\d{3}-\d{2}$/.test(id)) continue;
        if (dataUrl) await uploadPhotoData(id, dataUrl);
        else await savePhotoFn({ data: { partId: id, storagePath: null, isRemoved: true } });
      }
      setImportDone(true);
      await refresh();
      toast.success("기존 자료를 공동 저장소로 가져왔습니다. 이 기기의 원본도 보존했습니다.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "기존 자료를 모두 가져오지 못했습니다."); }
    finally { setImporting(false); }
  };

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

  const signOut = async () => {
    await supabase.auth.signOut();
    await navigate({ to: "/auth" });
  };
  const saveName = async () => {
    if (!displayName.trim()) return;
    try {
      await updateProfileFn({ data: { displayName: displayName.trim() } });
      await refresh();
      toast.success("직원 이름을 저장했습니다.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "이름을 저장하지 못했습니다."); }
  };
  const changeRole = async (userId: string, role: "admin" | "staff") => {
    try {
      await updateRoleFn({ data: { userId, role } });
      await refresh();
      toast.success("직원 권한을 변경했습니다.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "권한을 변경하지 못했습니다."); }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-primary">EDC Drone Parts</p>
              <h1 className="mt-1 text-3xl font-bold text-foreground">드론 부품 찾기</h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button asChild variant="outline"><Link to="/"><Store />쇼핑몰로 이동</Link></Button>
              <span className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs text-secondary-foreground">
                <Cloud className="h-4 w-4" /> {syncState === "saving" ? "저장 중…" : syncState === "error" ? "저장 오류" : "공동 저장됨"}
              </span>
              {data.profile.role === "admin" && <Link to="/mall-admin" className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground">쇼핑몰 관리</Link>}
              {data.profile.role === "admin" && <Link to="/secretary" className="rounded-md border border-border px-3 py-1.5 text-sm text-foreground hover:bg-accent">경영비서 메뉴(관리자)</Link>}
              <button onClick={() => setAccountOpen(true)} className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm text-foreground hover:bg-accent">
                <Users className="h-4 w-4" />{data.profile.displayName} · {data.profile.role === "admin" ? "관리자" : "일반"}
              </button>
              <button onClick={signOut} aria-label="로그아웃" className="rounded-md border border-border p-2 text-muted-foreground hover:bg-accent"><LogOut className="h-4 w-4" /></button>
            </div>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">부품 {parts.length}종 · 재고와 사진은 로그인한 직원이 모든 기기에서 함께 관리합니다. 모델·규격·단가는 시연용 가상 데이터입니다.</p>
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
          {localCount > 0 && !importDone && (
            <div className="mb-4 rounded-lg border border-primary bg-card p-4">
              <p className="font-semibold text-foreground">이 기기의 기존 자료 {localCount}건이 있습니다.</p>
              <p className="mt-1 text-sm text-muted-foreground">확인 후 공동 저장소로 가져올 수 있습니다. 가져온 뒤에도 이 기기의 원본은 삭제하지 않습니다.</p>
              <button disabled={importing} onClick={importLocalData} className="mt-3 rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50">
                {importing ? "가져오는 중…" : "기존 재고·사진 가져오기"}
              </button>
            </div>
          )}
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
                  <div className="min-w-0"><p className="truncate text-foreground">{p.name}</p><p className="font-mono text-xs text-muted-foreground">{p.model}</p></div>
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
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-lg bg-card p-6" onClick={(e) => e.stopPropagation()}>
            <PartPhoto p={open} big src={photoOf(open)} />
            <div className="flex flex-wrap gap-2">
              <label className={`cursor-pointer rounded-md border border-border px-3 py-1.5 text-sm text-foreground hover:bg-accent ${photoBusy ? "pointer-events-none opacity-50" : ""}`}>
                {photoBusy === open.id ? "사진 저장 중…" : photoOf(open) ? "사진 교체" : "사진 올리기"}
                <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label="부품 사진 파일" disabled={photoBusy !== null}
                  onChange={(e) => { void uploadPhoto(open.id, e.target.files?.[0]); e.target.value = ""; }} />
              </label>
              {photoOf(open) && <button disabled={photoBusy !== null} onClick={() => void removePhoto(open.id)} className="rounded-md border border-destructive px-3 py-1.5 text-sm text-destructive disabled:opacity-50">사진 삭제</button>}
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
              <p className="text-xs text-muted-foreground">수량을 바꾸면 자동 저장되고 다른 기기에도 반영됩니다.</p>
              <div className="mt-2 flex items-center gap-2">
                <button className="h-9 w-9 rounded border border-border bg-card" onClick={() => recordStock(open.id, stockOf(open) - 1)}>−</button>
                <input type="number" min={0} max={1000000} step={1} value={stockOf(open)} onChange={(e) => recordStock(open.id, Number(e.target.value))}
                  className="h-9 w-24 rounded border border-input bg-card text-center text-foreground" aria-label="재고 수량" />
                <button className="h-9 w-9 rounded border border-border bg-card" onClick={() => recordStock(open.id, stockOf(open) + 1)}>+</button>
                <span className="text-sm text-foreground">{open.unit}</span>
                <button className="ml-auto rounded border border-destructive px-2 py-1 text-xs text-destructive" onClick={() => recordStock(open.id, 0)}>없음</button>
              </div>
              {stocks[open.id] && <p className="mt-2 text-xs text-muted-foreground">마지막 저장: {new Date(stocks[open.id]!.updatedAt).toLocaleString("ko-KR")}</p>}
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

      {accountOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4" onClick={() => setAccountOpen(false)}>
          <section className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg bg-card p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-foreground">내 정보와 직원 권한</h2>
            <p className="mt-1 text-sm text-muted-foreground">{user.email} · {data.profile.role === "admin" ? "관리자" : "일반 사용자"}</p>
            <label className="mt-5 block text-sm font-medium text-foreground">직원 이름</label>
            <div className="mt-1 flex gap-2">
              <input value={displayName} maxLength={80} onChange={(e) => setDisplayName(e.target.value)} className="min-w-0 flex-1 rounded-md border border-input bg-background px-3 py-2 text-foreground" />
              <button onClick={saveName} className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground">이름 저장</button>
            </div>
            {canManageMembers(data.profile.role) && (
              <div className="mt-6 border-t border-border pt-4">
                <h3 className="font-semibold text-foreground">직원 권한 관리</h3>
                <p className="mt-1 text-xs text-muted-foreground">관리자와 일반 사용자 모두 재고·사진을 수정할 수 있습니다. 권한 변경은 관리자만 가능하며 마지막 관리자는 유지됩니다.</p>
                <ul className="mt-3 space-y-2">
                  {data.members.map((member) => (
                    <li key={member.userId} className="flex items-center justify-between gap-3 rounded-md border border-border p-3">
                      <div className="min-w-0"><p className="truncate text-sm font-medium text-foreground">{member.displayName}</p>{member.userId === user.id && <p className="text-xs text-muted-foreground">내 계정</p>}</div>
                      <select aria-label={`${member.displayName} 권한`} value={member.role} onChange={(e) => void changeRole(member.userId, e.target.value as "admin" | "staff")}
                        className="rounded-md border border-input bg-background px-2 py-1.5 text-sm text-foreground">
                        <option value="staff">일반 사용자</option><option value="admin">관리자</option>
                      </select>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {canManageMembers(data.profile.role) && <WeeklySummary />}
            <div className="mt-6 flex justify-end"><button onClick={() => setAccountOpen(false)} className="rounded-md border border-border px-4 py-2 text-sm text-foreground">닫기</button></div>
          </section>
        </div>
      )}
    </div>
  );
}
