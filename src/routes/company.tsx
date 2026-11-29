import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteShell, STORE_URL } from "@/components/site/SiteShell";
import { categories, allProducts } from "@/lib/shop-products";

export const Route = createFileRoute("/company")({
  head: () => ({
    meta: [
      { title: "회사소개 | 이디씨드론몰" },
      { name: "description", content: "이디씨드론몰은 원하시는 드론의 모든것을 판매 합니다. 상호명 주식회사 이디씨, 대표자 남효순." },
      { property: "og:title", content: "회사소개 | 이디씨드론몰" },
      { property: "og:description", content: "원하시는 드론의 모든것을 판매 합니다." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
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
          <p className="text-xs font-semibold tracking-widest text-mall">ABOUT EDC DRONE MALL</p>
          <h1 className="mt-3 text-4xl font-black sm:text-5xl">이디씨드론몰</h1>
          <p className="mt-4 text-lg opacity-90">원하시는 드론의 모든것을 판매 합니다.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/" className="rounded-md bg-mall px-5 py-2.5 text-sm font-semibold">쇼핑몰 바로가기</Link>
            <a href={STORE_URL} target="_blank" rel="noreferrer" className="rounded-md border border-mall-foreground/40 px-5 py-2.5 text-sm">네이버 스마트스토어 ↗</a>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 pt-12">
        <h2 className="text-2xl font-bold">판매 부품</h2>
        <p className="mt-1 text-sm text-muted-foreground">드론 조립과 수리에 필요한 부품 {allProducts.length}종</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {categories.map((c) => <span key={c} className="rounded-full border border-border px-3 py-1 text-sm">{c}</span>)}
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 pt-12">
        <h2 className="text-2xl font-bold">판매자정보</h2>
        <dl className="mt-4 grid max-w-xl grid-cols-[120px_1fr] border-t-2 border-foreground text-sm">
          {[["상호명", "주식회사 이디씨"], ["대표자", "남효순"], ["쇼핑몰", "이디씨드론몰"], ["소재지", "강원특별자치도 평창군 대관령면"]].map(([k, v]) => (
            <div key={k} className="contents"><dt className="border-b border-border bg-muted/50 px-3 py-3 font-medium">{k}</dt><dd className="border-b border-border px-3 py-3">{v}</dd></div>
          ))}
        </dl>
      </section>
    </SiteShell>
  );
}
