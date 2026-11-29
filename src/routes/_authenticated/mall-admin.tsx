import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { loadShopSettings } from "@/hooks/use-shop-settings";
import { allProducts, categories, getBasePrice, won, type ProductSetting } from "@/lib/shop-products";
import { getProductDetail } from "@/lib/product-detail";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/mall-admin")({
  beforeLoad: async ({ context }) => {
    const { data } = await supabase.rpc("has_role", { _user_id: (context as { user: { id: string } }).user.id, _role: "admin" });
    if (!data) throw redirect({ to: "/admin" });
  },
  head: () => ({ meta: [{ title: "웹사이트·쇼핑몰 관리 | 이디씨드론몰 관리자" }, { name: "description", content: "이디씨드론몰 상품 판매가·품절·숨김, 주문과 상품 상세 정보를 관리하는 관리자 화면입니다." }, { property: "og:title", content: "웹사이트·쇼핑몰 관리 | 이디씨드론몰 관리자" }, { property: "og:description", content: "이디씨드론몰 상품 설정과 주문, 상품 상세 확인을 위한 관리자 화면" }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: MallAdmin,
});

type Stats = { total: number; pending: number; sales: number };

function MallAdmin() {
  const [settings, setSettings] = useState<Record<string, ProductSetting>>({});
  const [stats, setStats] = useState<Stats>({ total: 0, pending: 0, sales: 0 });
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("전체");
  const [sourceFilter, setSourceFilter] = useState("전체");
  const [draft, setDraft] = useState<Record<string, string>>({});

  const load = async () => {
    const { data, error } = await supabase.from("shop_product_settings").select("product_id, price, hidden, sold_out");
    if (error) { toast.error("상품 설정을 불러오지 못했습니다."); return; }
    setSettings(Object.fromEntries((data as ProductSetting[]).map((r) => [r.product_id, r])));
    void loadShopSettings(true);
  };
  useEffect(() => {
    void load();
    void supabase.from("shop_orders").select("status, total").then(({ data }) => {
      const rows = (data ?? []) as { status: string; total: number }[];
      setStats({ total: rows.length, pending: rows.filter((r) => r.status === "접수").length, sales: rows.filter((r) => r.status !== "취소").reduce((s, r) => s + r.total, 0) });
    });
  }, []);

  const save = async (id: string, patch: Partial<ProductSetting>) => {
    const cur = settings[id] ?? { product_id: id, price: null, hidden: false, sold_out: false };
    const row = { ...cur, ...patch, product_id: id, updated_at: new Date().toISOString() };
    const { error } = await supabase.from("shop_product_settings").upsert(row);
    if (error) toast.error("저장하지 못했습니다."); else { toast.success("저장했습니다."); void load(); }
  };

  const list = useMemo(() => allProducts.filter((p) => {
    const d = getProductDetail(p.id);
    return (cat === "전체" || p.cat === cat) && (sourceFilter === "전체" || (sourceFilter === "판매 상품" ? !d.temporary : sourceFilter === "첨부 상세 자료" ? d.gallery.length > 0 : d.temporary)) && `${p.id} ${p.name} ${d.source.url ?? ""}`.toLowerCase().includes(q.toLowerCase());
  }), [q, cat, sourceFilter]);
  const hiddenCount = Object.values(settings).filter((s) => s.hidden).length;
  const soldCount = Object.values(settings).filter((s) => s.sold_out).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 sm:flex sm:justify-between">
        <h1 className="text-2xl font-bold">웹사이트·쇼핑몰 관리</h1>
        <div className="flex flex-wrap gap-2 text-sm">
          <a href="/" target="_blank" rel="noreferrer" className="rounded-md bg-primary px-3 py-1.5 text-primary-foreground">쇼핑몰 열기</a>
          <Link to="/orders" className="rounded-md border border-border px-3 py-1.5">주문 관리</Link>
          <Link to="/admin" className="rounded-md border border-border px-3 py-1.5">관리자 홈</Link>
        </div>
      </div>

      <nav aria-label="웹사이트 관리 메뉴" className="mt-6 flex flex-wrap gap-2 border-y border-border py-4">
        <Button asChild variant="outline"><Link to="/company">회사소개 확인</Link></Button>
        <Button asChild variant="outline"><Link to="/secretary">AI 경영비서</Link></Button>
        <Button asChild variant="outline"><Link to="/admin">부품 공동관리</Link></Button>
        <Button asChild variant="outline"><Link to="/orders">주문 관리</Link></Button>
      </nav>

      <section className="mt-4 border-b border-border py-4 text-sm">
        <h2 className="font-bold">접속 주소</h2>
        <p className="mt-1">쇼핑몰: <a className="text-primary underline" href="https://drone-part-compass.lovable.app/" target="_blank" rel="noreferrer">https://drone-part-compass.lovable.app/</a></p>
        <p>관리자: <a className="text-primary underline" href="https://drone-part-compass.lovable.app/admin" target="_blank" rel="noreferrer">https://drone-part-compass.lovable.app/admin</a> (로그인 필요)</p>
        <p className="break-all">웹사이트 관리: <a className="text-primary underline" href="https://drone-part-compass.lovable.app/mall-admin" target="_blank" rel="noreferrer">https://drone-part-compass.lovable.app/mall-admin</a> (관리자 전용)</p>
      </section>

      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[["전체 주문", `${stats.total}건`], ["처리 대기", `${stats.pending}건`], ["주문 금액(취소 제외)", won(stats.sales)], ["숨긴 상품", `${hiddenCount}개`], ["품절 상품", `${soldCount}개`]].map(([k, v]) => (
          <div key={k} className="rounded-lg border border-border bg-card p-3"><dt className="text-xs text-muted-foreground">{k}</dt><dd className="mt-1 text-lg font-bold">{v}</dd></div>
        ))}
      </dl>

      <div className="mt-6 flex flex-wrap gap-2">
        <input aria-label="상품 검색" value={q} onChange={(e) => setQ(e.target.value)} placeholder="상품명·자사몰/스마트스토어 상품번호 검색" className="min-w-0 flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm" />
        <select aria-label="상품 분류" value={cat} onChange={(e) => setCat(e.target.value)} className="rounded-md border border-input bg-background px-2 py-2 text-sm">
          <option>전체</option>{categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select aria-label="상세 자료 구분" value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)} className="rounded-md border border-input bg-background px-2 py-2 text-sm">{["전체", "판매 상품", "첨부 상세 자료", "예시 상품"].map((value) => <option key={value}>{value}</option>)}</select>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{list.length}개 상품 · 판매가를 비우고 저장하면 기본가로 돌아갑니다.</p>

      <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-card">
        {list.map((p) => {
          const s = settings[p.id];
          const d = getProductDetail(p.id);
          const price = draft[p.id] ?? (s?.price != null ? String(s.price) : "");
          return (
            <li key={p.id} className="grid gap-2 p-3 text-sm sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
              <div className="min-w-0">
                <p className="break-words font-medium">{p.name}</p>
                <p className="text-xs text-muted-foreground">{p.id} · {p.cat} · 기본가 {won(getBasePrice(p.id))}</p>
                <p className="mt-1 text-xs text-muted-foreground">{d.temporary ? "예시 자료 · 검색 제외" : d.source.date ? `상품별 설명 · 자료 기준 ${d.source.date}` : "상품별 설명"}{d.gallery.length > 0 && " · 첨부 사진 반영"}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button asChild variant="outline" size="sm"><Link to="/product/$id" params={{ id: p.id }}>상세 확인</Link></Button>
                {d.source.url && <Button asChild variant="ghost" size="sm"><a href={d.source.url} target="_blank" rel="noreferrer">원본 자료 ↗</a></Button>}
                <input aria-label={`${p.id} 판매가`} inputMode="numeric" value={price} placeholder={String(getBasePrice(p.id))} onChange={(e) => setDraft({ ...draft, [p.id]: e.target.value.replace(/\D/g, "") })} className="w-28 rounded border border-input bg-background px-2 py-1" />
                <Button variant="outline" size="sm" onClick={() => { void save(p.id, { price: price === "" ? null : Number(price) }); setDraft(({ [p.id]: _, ...rest }) => rest); }}>가격 저장</Button>
                <label className="flex items-center gap-1"><input type="checkbox" checked={s?.sold_out ?? false} onChange={(e) => save(p.id, { sold_out: e.target.checked })} />품절</label>
                <label className="flex items-center gap-1"><input type="checkbox" checked={s?.hidden ?? false} onChange={(e) => save(p.id, { hidden: e.target.checked })} />숨김</label>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
