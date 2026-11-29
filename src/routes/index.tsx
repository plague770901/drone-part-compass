import { createFileRoute } from "@tanstack/react-router";
import { Fragment } from "react";
import { SiteShell, CouponBanner } from "@/components/site/SiteShell";
import { ShopHero } from "@/components/site/ShopHero";
import { allProducts, isHidden } from "@/lib/shop-products";
import { ProductCard } from "@/components/site/ProductCard";
import { PopularProducts } from "@/components/site/PopularProducts";
import { useShopSettings } from "@/hooks/use-shop-settings";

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
  useShopSettings();
  const list = allProducts.filter((p) => !isHidden(p.id));
  const collections = [
    { title: "가장 인기 있는 상품", label: "BEST SELECTION", note: "추천 선정 상품 · 실제 판매 순위 미집계", ids: ["EDC-S03", "EDC-S04", "EDC-S06", "EDC-S05", "EDC-S07", "EDC-S08", "EDC-S09", "EDC-S10", "EDC-S12", "EDC-S13"] },
    { title: "신제품", label: "NEW COLLECTION", note: "새롭게 소개하는 상품 · 출시일·신규 등록일 확인 전 임시 선정", ids: ["EDC-S09", "EDC-S13", "EDC-S12", "EDC-S15"] },
    { title: "이달의 프로모션 상품", label: "MONTHLY PICKS", note: "프로모션 후보 상품 · 별도 할인 및 행사 기간 미확정", ids: ["EDC-S07", "EDC-S08", "EDC-S10", "EDC-S11"] },
  ];

  return (
    <SiteShell>
      <ShopHero />
      <div id="products" className="mx-auto max-w-6xl scroll-mt-5 px-4 py-8">
        <div>
          {collections.map((collection) => {
            const rows = collection.ids.flatMap((id) => { const p = list.find((item) => item.id === id); return p ? [p] : []; });
            return <Fragment key={collection.title}><section id={collection.label === "MONTHLY PICKS" ? "monthly-picks" : undefined} className="mt-10 scroll-mt-20" aria-label={collection.title}><p className="text-xs font-semibold text-mall">{collection.label}</p><h2 className="mt-2 border-b-2 border-foreground pb-3 text-2xl font-bold">{collection.title}</h2><p className="mt-2 text-xs leading-relaxed text-muted-foreground">{collection.note}</p>{collection.label === "BEST SELECTION" ? <PopularProducts products={rows} /> : <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">{rows.map((p) => <ProductCard key={p.id} p={p} />)}</div>}{rows.length === 0 && <p className="py-6 text-sm text-muted-foreground">상품 준비 중입니다.</p>}</section>{collection.label === "BEST SELECTION" && <CouponBanner />}</Fragment>;
          })}
          {list.length === 0 && <p className="mt-10 text-center text-sm text-muted-foreground">찾는 부품이 없습니다.</p>}
        </div>
      </div>
    </SiteShell>
  );
}

