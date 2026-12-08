import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";
import { categories, allProducts } from "@/lib/shop-products";
import { BUSINESS_ADDRESS, REPRESENTATIVE_NAME, SELLER_NAME, SHOP_NAME, STORE_URL, VIRTUAL_COMPANY_NOTICE } from "@/lib/site-info";

export const Route = createFileRoute("/company")({
  head: () => ({
    meta: [
      { title: "회사소개 | 드론세상" },
      { name: "description", content: "드론 부품부터 조립·교체까지 필요한 부품을 쉽게 찾는 드론세상 회사소개와 시연용 가상 판매자 정보입니다." },
      { property: "og:title", content: "회사소개 | 드론세상" },
      { property: "og:description", content: "드론세상 회사소개와 시연용 가상 판매자 정보" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, follow" },
      { property: "og:url", content: "https://drone-part-compass.lovable.app/company" },
    ],
    links: [{ rel: "canonical", href: "https://drone-part-compass.lovable.app/company" }],
  }),
  component: CompanyPage,
});

function CompanyPage() {
  return (
    <SiteShell>
      <section className="bg-mall-dark text-mall-foreground">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <p className="text-xs font-semibold tracking-widest text-mall">ABOUT DRONE WORLD</p>
          <h1 className="mt-3 text-4xl font-black sm:text-5xl">{SHOP_NAME}</h1>
          <p className="mt-4 max-w-2xl text-lg opacity-90">드론 부품부터 조립·교체까지, 필요한 부품을 쉽게 찾는 드론세상입니다.</p>
          <p className="mt-5 max-w-2xl rounded-md border border-mall-foreground/30 px-4 py-3 text-xs leading-relaxed">{VIRTUAL_COMPANY_NOTICE}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/" className="rounded-md bg-mall px-5 py-2.5 text-sm font-semibold">쇼핑몰 바로가기</Link>
            <a href={STORE_URL} target="_blank" rel="noreferrer" className="rounded-md border border-mall-foreground/40 px-5 py-2.5 text-sm">스마트스토어(가상 링크) ↗</a>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 pt-12">
        <h2 className="text-2xl font-bold">드론세상 안내</h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">카테고리와 모델번호로 드론 부품을 찾고, 상품별 사양과 구매 전 확인사항을 비교할 수 있습니다. 학교·학원·교육기관은 필요한 상품과 수량으로 견적서 초안을 준비할 수 있습니다.</p>
      </section>
      <section className="mx-auto max-w-6xl px-4 pt-12">
        <h2 className="text-2xl font-bold">판매 부품</h2>
        <p className="mt-1 text-sm text-muted-foreground">드론 조립과 수리에 필요한 부품 {allProducts.length}종</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {categories.map((c) => <span key={c} className="rounded-full border border-border px-3 py-1 text-sm">{c}</span>)}
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 pt-12">
        <h2 className="text-2xl font-bold">판매자정보 <span className="text-sm font-normal text-mall">시연용 가상 정보</span></h2>
        <dl className="mt-4 grid max-w-xl grid-cols-[120px_1fr] border-t-2 border-foreground text-sm">
          {[["상호명", `${SELLER_NAME} (가상)`], ["대표자", `${REPRESENTATIVE_NAME} (가상)`], ["쇼핑몰", SHOP_NAME], ["사업자 주소", `${BUSINESS_ADDRESS} (가상)`]].map(([k, v]) => (
            <div key={k} className="contents"><dt className="border-b border-border bg-muted/50 px-3 py-3 font-medium">{k}</dt><dd className="border-b border-border px-3 py-3">{v}</dd></div>
          ))}
        </dl>
        <p className="mt-4 max-w-xl text-xs leading-relaxed text-muted-foreground">{VIRTUAL_COMPANY_NOTICE}</p>
      </section>
    </SiteShell>
  );
}
