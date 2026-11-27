import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { SiteShell } from "@/components/site/SiteShell";
import { allProducts, cartTotal, won } from "@/lib/shop-products";

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "EDC 드론 쇼핑몰 | 드론 완제품·부품 구매" },
      { name: "description", content: "이디씨 자사몰에서 드론 완제품과 프레임·모터·배터리 등 부품을 주문하세요." },
      { property: "og:title", content: "EDC 드론 쇼핑몰" },
      { property: "og:description", content: "드론 완제품과 부품을 이디씨에서 직접 주문하세요." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ShopPage,
});

function ShopPage() {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [q, setQ] = useState("");
  const [group, setGroup] = useState<"전체" | "드론 완제품" | "부품">("전체");
  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "", memo: "" });
  const [sending, setSending] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [method, setMethod] = useState<"카드" | "계좌이체" | "간편결제">("카드");
  const [card, setCard] = useState("");
  const [done, setDone] = useState<{ code: string; total: number; method: string } | null>(null);

  useEffect(() => { try { setCart(JSON.parse(localStorage.getItem("edc-cart") ?? "{}")); } catch { /* empty */ } }, []);
  const update = (next: Record<string, number>) => { setCart(next); localStorage.setItem("edc-cart", JSON.stringify(next)); };
  const add = (id: string, d: number) => { const n = { ...cart, [id]: Math.max(0, (cart[id] ?? 0) + d) }; if (!n[id]) delete n[id]; update(n); };

  const list = useMemo(() => allProducts.filter((p) => (group === "전체" || p.group === group) && `${p.name} ${p.desc} ${p.cat}`.toLowerCase().includes(q.toLowerCase())), [q, group]);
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
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[1fr_340px]">
        <div>
          <h1 className="text-3xl font-bold">쇼핑몰</h1>
          <div className="mt-4 flex flex-wrap gap-2">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="제품·부품 검색" className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm" />
            {(["전체", "드론 완제품", "부품"] as const).map((g) => (
              <button key={g} onClick={() => setGroup(g)} className={`rounded-md px-3 py-2 text-sm ${group === g ? "bg-primary text-primary-foreground" : "border border-border"}`}>{g}</button>
            ))}
          </div>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {list.slice(0, 120).map((p) => (
              <li key={p.id} className="flex flex-col rounded-lg border border-border bg-card p-4">
                <span className="text-xs text-muted-foreground">{p.group} · {p.cat}</span>
                <h2 className="mt-1 font-semibold">{p.name}</h2>
                <p className="mt-1 flex-1 text-sm text-muted-foreground">{p.desc}</p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="font-bold text-primary">{won(p.price)}</span>
                  <button onClick={() => add(p.id, 1)} className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground">담기</button>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <aside className="h-fit rounded-lg border border-border bg-card p-4 lg:sticky lg:top-4">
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
              <button disabled={sending} onClick={openPay} className="w-full rounded-md bg-primary py-2 text-sm font-medium text-primary-foreground disabled:opacity-50">결제하기</button>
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
