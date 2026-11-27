import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { SiteShell } from "@/components/site/SiteShell";
import { allProducts, cartTotal, categories, won, type Product } from "@/lib/shop-products";
import { STORE_URL } from "@/components/site/SiteShell";

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "이디씨드론몰 | 드론 부품 전문 쇼핑몰" },
      { name: "description", content: "원하시는 드론의 모든것을 판매 합니다. 프레임·모터·배터리·프로펠러 등 드론 부품을 이디씨드론몰에서 주문하세요." },
      { property: "og:title", content: "이디씨드론몰" },
      { property: "og:description", content: "드론 부품 전문 쇼핑몰 이디씨드론몰" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ShopPage,
});

function ShopPage() {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [q, setQ] = useState("");
  const [group, setGroup] = useState<string>("전체");
  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "", memo: "" });
  const [sending, setSending] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [method, setMethod] = useState<"카드" | "계좌이체" | "간편결제">("카드");
  const [card, setCard] = useState("");
  const [done, setDone] = useState<{ code: string; total: number; method: string } | null>(null);

  useEffect(() => { try { setCart(JSON.parse(localStorage.getItem("edc-cart") ?? "{}")); } catch { /* empty */ } }, []);
  const update = (next: Record<string, number>) => { setCart(next); localStorage.setItem("edc-cart", JSON.stringify(next)); };
  const add = (id: string, d: number) => { const n = { ...cart, [id]: Math.max(0, (cart[id] ?? 0) + d) }; if (!n[id]) delete n[id]; update(n); };

  const list = useMemo(() => allProducts.filter((p) => (group === "전체" || p.cat === group) && `${p.name} ${p.desc} ${p.cat}`.toLowerCase().includes(q.toLowerCase())), [q, group]);
  const total = cartTotal(cart);
  const items = Object.entries(cart).map(([id, qty]) => ({ p: allProducts.find((x) => x.id === id), qty })).filter((x) => x.p);

  const openPay = () => {
    if (!form.name.trim() || form.phone.trim().length < 5) { toast.error("이름과 연락처를 입력해 주세요."); return; }
    setPayOpen(true);
  };

  const order = async () => {
    if (method === "카드" && card.replace(/\D/g, "").length < 12) { toast.error("카드 번호를 입력해 주세요. (가상 결제: 아무 숫자나 가능)"); return; }
    setSending(true);
    await new Promise((r) => setTimeout(r, 1200));
    const code = `TEST-${Date.now().toString().slice(-8)}`;
    const payNote = `[가상결제 완료] ${method} · 승인번호 ${code}`;
    const { error } = await supabase.from("shop_orders").insert({
      customer_name: form.name.trim(), phone: form.phone.trim(), email: form.email || null, address: form.address || null, memo: [payNote, form.memo].filter(Boolean).join(" / "),
      items: items.map(({ p, qty }) => ({ id: p!.id, name: p!.name, price: p!.price, qty })), total,
    });
    setSending(false);
    if (error) { toast.error("주문을 접수하지 못했습니다. 다시 시도해 주세요."); return; }
    const paid = total;
    update({}); setForm({ name: "", phone: "", email: "", address: "", memo: "" }); setCard(""); setPayOpen(false);
    setDone({ code, total: paid, method });
  };

  return (
    <SiteShell>
      <section className="bg-mall-dark text-mall-foreground">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <p className="text-xs font-semibold tracking-widest text-mall">EDC DRONE MALL</p>
          <h1 className="mt-2 text-3xl font-black leading-tight sm:text-4xl">드론 부품, 필요한 것만<br />빠르게 찾으세요</h1>
          <p className="mt-3 max-w-lg text-sm opacity-80">프레임·추진·전원·제어·영상까지 {allProducts.length}종의 드론 부품을 판매합니다.</p>
          <a href={STORE_URL} target="_blank" rel="noreferrer" className="mt-5 inline-block rounded-md bg-mall px-4 py-2 text-sm font-semibold">스마트스토어에서도 구매하기 ↗</a>
        </div>
      </section>
      <div className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 py-3">
          {["전체", ...categories].map((g) => (
            <button key={g} onClick={() => setGroup(g)} className={`shrink-0 rounded-full px-4 py-1.5 text-sm ${group === g ? "bg-mall text-mall-foreground" : "border border-border hover:border-mall"}`}>{g}</button>
          ))}
        </div>
      </div>
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[1fr_320px]">
        <div>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="부품명·규격 검색" className="w-full rounded-md border-2 border-mall bg-background px-4 py-2.5 text-sm" />
          {(group === "전체" && !q ? categories : [group === "전체" ? "검색 결과" : group]).map((cat) => {
            const rows = cat === "검색 결과" ? list : list.filter((p) => p.cat === cat);
            if (!rows.length) return null;
            const shown = group === "전체" && !q ? rows.slice(0, 8) : rows;
            const [hero, ...rest] = shown;
            return (
              <section key={cat} className="mt-8">
                <div className="flex items-end justify-between border-b-2 border-foreground pb-2">
                  <h2 className="text-xl font-bold">{cat}</h2>
                  {group === "전체" && !q && <button onClick={() => setGroup(cat)} className="text-xs text-muted-foreground hover:text-mall">전체보기 ({rows.length}) →</button>}
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
                  <ProductCard p={hero!} onAdd={() => add(hero!.id, 1)} />
                  {rest.map((p) => <ProductCard key={p.id} p={p} onAdd={() => add(p.id, 1)} />)}
                </div>
              </section>
            );
          })}
          {list.length === 0 && <p className="mt-10 text-center text-sm text-muted-foreground">찾는 부품이 없습니다.</p>}
        </div>
        <aside className="h-fit rounded-lg border border-border bg-card p-4 lg:sticky lg:top-16">
          <h2 className="font-semibold">장바구니</h2>
          {items.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">담은 상품이 없습니다.</p> : (
            <ul className="mt-2 space-y-2 text-sm">
              {items.map(({ p, qty }) => (
                <li key={p!.id} className="flex items-center justify-between gap-2">
                  <span className="flex-1">{p!.name}</span>
                  <button onClick={() => add(p!.id, -1)} className="rounded border border-border px-2">−</button>{qty}
                  <button onClick={() => add(p!.id, 1)} className="rounded border border-border px-2">+</button>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 border-t border-border pt-3 font-bold">합계 {won(total)}</p>
          {items.length > 0 && (
            <div className="mt-3 space-y-2">
              {([["name", "이름 *"], ["phone", "연락처 *"], ["email", "이메일"], ["address", "배송 주소"], ["memo", "요청사항"]] as const).map(([k, l]) => (
                <input key={k} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} placeholder={l} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
              ))}
              <button disabled={sending} onClick={openPay} className="w-full rounded-md bg-mall py-2.5 text-sm font-bold text-mall-foreground disabled:opacity-50">결제하기</button>
              <p className="text-xs text-muted-foreground">가상 결제입니다. 실제로 돈이 나가지 않습니다.</p>
            </div>
          )}
        </aside>
      </div>
      {payOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" onClick={() => !sending && setPayOpen(false)}>
          <div className="w-full max-w-sm rounded-lg bg-card p-5" onClick={(e) => e.stopPropagation()}>
            <p className="rounded bg-amber-100 px-2 py-1 text-xs text-amber-900">가상 결제 화면 · 실제 결제되지 않습니다</p>
            <h2 className="mt-3 text-lg font-semibold">결제 금액 {won(total)}</h2>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {(["카드", "계좌이체", "간편결제"] as const).map((m) => (
                <button key={m} onClick={() => setMethod(m)} className={`rounded-md py-2 text-sm ${method === m ? "bg-primary text-primary-foreground" : "border border-border"}`}>{m}</button>
              ))}
            </div>
            {method === "카드" && <input value={card} onChange={(e) => setCard(e.target.value)} placeholder="카드 번호 (예: 1234 5678 9012 3456)" className="mt-3 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />}
            {method === "계좌이체" && <p className="mt-3 text-sm text-muted-foreground">가상 계좌: 이디씨은행 000-0000-0000 (예금주 주식회사 이디씨)</p>}
            {method === "간편결제" && <p className="mt-3 text-sm text-muted-foreground">간편결제 앱 승인을 가상으로 진행합니다.</p>}
            <div className="mt-4 flex gap-2">
              <button disabled={sending} onClick={() => setPayOpen(false)} className="flex-1 rounded-md border border-border py-2 text-sm">취소</button>
              <button disabled={sending} onClick={order} className="flex-1 rounded-md bg-primary py-2 text-sm font-medium text-primary-foreground disabled:opacity-50">{sending ? "결제 중…" : `${won(total)} 결제`}</button>
            </div>
          </div>
        </div>
      )}
      {done && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-lg bg-card p-5 text-center">
            <h2 className="text-lg font-semibold">결제가 완료되었습니다</h2>
            <p className="mt-2 text-sm text-muted-foreground">{done.method} · {won(done.total)}</p>
            <p className="mt-1 text-sm">승인번호 {done.code}</p>
            <p className="mt-2 text-xs text-muted-foreground">가상 결제이며 실제 금액은 청구되지 않았습니다.</p>
            <button onClick={() => setDone(null)} className="mt-4 w-full rounded-md bg-primary py-2 text-sm text-primary-foreground">확인</button>
          </div>
        </div>
      )}
    </SiteShell>
  );
}

function ProductCard({ p, onAdd }: { p: Product; onAdd: () => void }) {
  return (
    <article className={`group flex flex-col overflow-hidden rounded-lg border border-border bg-card`}>
      <Link to="/product/$id" params={{ id: p.id }} className="relative block aspect-square bg-muted">
        {p.photo ? <img src={p.photo} alt={p.name} loading="lazy" className="h-full w-full object-cover" /> : (
          <div className="grid h-full w-full place-items-center p-4 text-center"><span className="text-xl font-black text-muted-foreground/40">{p.cat}</span></div>
        )}
        {p.best && <span className="absolute left-2 top-2 rounded bg-mall px-2 py-0.5 text-xs font-bold text-mall-foreground">BEST</span>}
      </Link>
      <div className="flex flex-1 flex-col p-3">
        <Link to="/product/$id" params={{ id: p.id }} className="hover:text-mall"><h3 className="line-clamp-2 text-sm font-medium">{p.name}</h3></Link>
        <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{p.desc}</p>
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="font-bold">{won(p.price)}</span>
          <button onClick={onAdd} className="rounded bg-mall-dark px-2.5 py-1 text-xs text-mall-foreground hover:bg-mall">담기</button>
        </div>
      </div>
    </article>
  );
}
