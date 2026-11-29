import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import heroDrone from "@/assets/mall/drone_sky_hero.png.asset.json";
import { Checkout } from "@/components/site/Checkout";
import { addToCart, cartItems, useCart, writeCart } from "@/lib/cart";
import { SiteShell } from "@/components/site/SiteShell";
import { allProducts, cartTotal, categories, isHidden, isSoldOut, won, type Product } from "@/lib/shop-products";
import { useShopSettings } from "@/hooks/use-shop-settings";
import { STORE_URL } from "@/components/site/SiteShell";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "이디씨드론몰 | 드론 부품 전문 쇼핑몰" },
      { name: "description", content: "원하시는 드론의 모든것을 판매 합니다. 프레임·모터·배터리·프로펠러 등 드론 부품을 이디씨드론몰에서 주문하세요." },
      { property: "og:title", content: "이디씨드론몰" },
      { property: "og:description", content: "드론 부품 전문 쇼핑몰 이디씨드론몰" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { property: "og:url", content: "https://drone-part-compass.lovable.app/" },
    ],
    links: [{ rel: "canonical", href: "https://drone-part-compass.lovable.app/" }],
  }),
  component: ShopPage,
});

function ShopPage() {
  const cart = useCart();
  const [q, setQ] = useState("");
  const [group, setGroup] = useState<string>("전체");
  const [payOpen, setPayOpen] = useState(false);
  const ver = useShopSettings();
  const add = (id: string, d: number) => addToCart(id, d);
  const list = useMemo(() => allProducts.filter((p) => !isHidden(p.id) && (group === "전체" || p.cat === group) && `${p.name} ${p.desc} ${p.cat}`.toLowerCase().includes(q.toLowerCase())), [q, group, ver]);
  const total = cartTotal(cart);
  const items = cartItems(cart);

  return (
    <SiteShell>
      <section className="relative isolate overflow-hidden bg-mall-dark text-mall-foreground">
        <img src={heroDrone.url} alt="푸른 하늘을 비행하는 드론" fetchPriority="high" width={1920} height={1272} className="absolute inset-0 -z-10 h-full w-full object-cover object-[70%_center]" />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-mall-dark via-mall-dark/75 to-mall-dark/10" />
        <div className="mx-auto flex min-h-[560px] max-w-6xl flex-col justify-center px-4 py-16 sm:min-h-[640px]">
          <p className="text-xs font-semibold tracking-[0.3em] text-mall">EDC DRONE MALL</p>
          <h1 className="mt-4 max-w-2xl text-4xl font-black leading-[1.1] sm:text-6xl">하늘을 나는 꿈,<br />부품 하나부터<br /><span className="text-mall">이디씨</span>가 함께합니다</h1>
          <p className="mt-6 max-w-xl text-base opacity-90 sm:text-lg">프레임부터 모터, 프로펠러, FC, 배터리까지. 원하시는 드론의 모든 것을 이디씨드론몰에서 한 번에 찾으세요.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#products" className="rounded-md bg-mall px-6 py-3 text-sm font-bold">부품 둘러보기</a>
            <a href={STORE_URL} target="_blank" rel="noreferrer" className="rounded-md border border-mall-foreground/50 px-6 py-3 text-sm font-semibold backdrop-blur-sm">스마트스토어 ↗</a>
          </div>
          <dl className="mt-12 grid max-w-xl grid-cols-3 gap-4 border-t border-mall-foreground/25 pt-6">
            <div><dt className="text-xs opacity-70">판매 부품</dt><dd className="mt-1 text-2xl font-black">{allProducts.length}종</dd></div>
            <div><dt className="text-xs opacity-70">국내 발송</dt><dd className="mt-1 text-2xl font-black">빠른 배송</dd></div>
            <div><dt className="text-xs opacity-70">조립·수리</dt><dd className="mt-1 text-2xl font-black">상담 가능</dd></div>
          </dl>
        </div>
      </section>
      <div id="products" className="sticky top-0 z-20 scroll-mt-0 border-b border-border bg-background/95 backdrop-blur">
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
            if (!hero) return null;
            return (
              <section key={cat} className="mt-8">
                <div className="flex items-end justify-between border-b-2 border-foreground pb-2">
                  <h2 className="text-xl font-bold">{cat}</h2>
                  {group === "전체" && !q && <button onClick={() => setGroup(cat)} className="text-xs text-muted-foreground hover:text-mall">전체보기 ({rows.length}) →</button>}
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
                  <ProductCard p={hero} onAdd={() => add(hero.id, 1)} />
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
                <li key={p.id} className="flex items-center justify-between gap-2">
                  <span className="flex-1">{p.name}</span>
                  <button onClick={() => add(p.id, -1)} className="rounded border border-border px-2">−</button>{qty}
                  <button onClick={() => add(p.id, 1)} className="rounded border border-border px-2">+</button>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 border-t border-border pt-3 font-bold">합계 {won(total)}</p>
          {items.length > 0 && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Link to="/cart" className="rounded-md border-2 border-mall py-2 text-center text-sm font-bold text-mall">장바구니</Link>
              <button onClick={() => setPayOpen(true)} className="rounded-md bg-mall py-2 text-sm font-bold text-mall-foreground">구매하기</button>
            </div>
          )}
        </aside>
      </div>
      <Checkout items={items} open={payOpen} onClose={() => setPayOpen(false)} onPaid={() => writeCart({})} />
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
          {isSoldOut(p.id) ? <span className="rounded bg-muted px-2.5 py-1 text-xs text-muted-foreground">품절</span> : <button onClick={onAdd} className="rounded bg-mall-dark px-2.5 py-1 text-xs text-mall-foreground hover:bg-mall">담기</button>}
        </div>
      </div>
    </article>
  );
}
