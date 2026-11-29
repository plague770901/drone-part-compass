import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { SiteShell } from "@/components/site/SiteShell";
import { Checkout } from "@/components/site/Checkout";
import { addToCart, cartItems, useCart, writeCart } from "@/lib/cart";
import { won } from "@/lib/shop-products";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "장바구니 | 이디씨드론몰" }, { name: "description", content: "이디씨드론몰 장바구니의 상품 수량과 금액을 확인하고 가상 구매를 진행하세요." }, { property: "og:title", content: "장바구니 | 이디씨드론몰" }, { property: "og:description", content: "장바구니 상품과 수량 확인 및 가상 구매" }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: CartPage,
});

function CartPage() {
  const cart = useCart();
  const items = cartItems(cart);
  const [pay, setPay] = useState(false);
  const total = items.reduce((s, { p, qty }) => s + p.price * qty, 0);
  return (
    <SiteShell>
      <div className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="text-2xl font-bold">장바구니</h1>
        {items.length === 0 ? (
          <p className="mt-10 text-center text-muted-foreground">담은 상품이 없습니다. <Link to="/" className="text-mall">쇼핑 계속하기</Link></p>
        ) : (
          <>
            <ul className="mt-6 divide-y divide-border border-y-2 border-foreground">
              {items.map(({ p, qty }) => (
                <li key={p.id} className="grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-3 py-3">
                  <div className="h-16 w-16 overflow-hidden rounded bg-muted">{p.photo && <img src={p.photo} alt="" className="h-full w-full object-cover" />}</div>
                  <div className="min-w-0">
                    <Link to="/product/$id" params={{ id: p.id }} className="line-clamp-1 text-sm font-medium hover:text-mall">{p.name}</Link>
                    <p className="text-xs text-muted-foreground">{won(p.price)}</p>
                    <div className="mt-1 flex items-center gap-2 text-sm">
                      <button aria-label="빼기" onClick={() => addToCart(p.id, -1)} className="rounded border border-border px-2">−</button>{qty}
                      <button aria-label="더하기" onClick={() => addToCart(p.id, 1)} className="rounded border border-border px-2">+</button>
                      <button onClick={() => addToCart(p.id, -qty)} className="ml-2 text-xs text-muted-foreground hover:text-mall">삭제</button>
                    </div>
                  </div>
                  <span className="font-bold">{won(p.price * qty)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap items-center justify-end gap-4">
              <span className="text-lg">합계 <b>{won(total)}</b></span>
              <button onClick={() => setPay(true)} className="rounded-md bg-mall px-8 py-3 font-bold text-mall-foreground">구매하기</button>
            </div>
          </>
        )}
      </div>
      <Checkout items={items} open={pay} onClose={() => setPay(false)} onPaid={() => writeCart({})} />
    </SiteShell>
  );
}
