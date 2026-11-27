import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";
import { drones, won } from "@/lib/shop-products";

export const Route = createFileRoute("/company")({
  head: () => ({
    meta: [
      { title: "주식회사 이디씨 | 드론 제작·부품 전문기업" },
      { name: "description", content: "강원 평창의 드론 제작 기업 이디씨. 교육용·촬영용·산업용 드론과 부품을 직접 판매합니다." },
      { property: "og:title", content: "주식회사 이디씨 | 드론 제작·부품 전문기업" },
      { property: "og:description", content: "교육용·촬영용·산업용 드론과 부품을 직접 판매합니다." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CompanyPage,
});

function CompanyPage() {
  return (
    <SiteShell>
      <section className="mx-auto max-w-6xl px-4 py-16">
        <p className="font-mono text-xs uppercase tracking-widest text-primary">Made in Daegwallyeong</p>
        <h1 className="mt-3 max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">설계부터 조립, 수리까지 직접 만드는 드론</h1>
        <p className="mt-4 max-w-xl text-muted-foreground">주식회사 이디씨는 교육·촬영·산업 현장에 맞는 드론을 제작하고, 조립과 수리에 필요한 부품 255종을 직접 공급합니다.</p>
        <div className="mt-6 flex gap-3">
          <Link to="/shop" className="rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">쇼핑몰 바로가기</Link>
        </div>
      </section>
      <section className="mx-auto grid max-w-6xl gap-4 px-4 sm:grid-cols-3">
        {[["드론 제작", "용도별 맞춤 설계와 양산"], ["부품 공급", "프레임·모터·배터리 등 255종"], ["수리·A/S", "점검, 부품 교체, 임대"]].map(([t, d]) => (
          <div key={t} className="rounded-lg border border-border bg-card p-5"><h2 className="font-semibold">{t}</h2><p className="mt-1 text-sm text-muted-foreground">{d}</p></div>
        ))}
      </section>
      <section className="mx-auto max-w-6xl px-4 pt-14">
        <h2 className="text-2xl font-bold">대표 제품</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {drones.map((d) => (
            <div key={d.id} className="rounded-lg border border-border bg-card p-5">
              <h3 className="font-semibold">{d.name}</h3><p className="mt-1 text-sm text-muted-foreground">{d.desc}</p>
              <p className="mt-3 font-bold text-primary">{won(d.price)}</p>
            </div>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
