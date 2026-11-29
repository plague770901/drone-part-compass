import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { Checkout } from "@/components/site/Checkout";
import { addToCart } from "@/lib/cart";
import { toast } from "sonner";
import { SiteShell } from "@/components/site/SiteShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import { allProducts, isSoldOut, won } from "@/lib/shop-products";
import { useShopSettings } from "@/hooks/use-shop-settings";
import { getProductDetail } from "@/lib/product-detail";
import whiteReference from "@/assets/mall/propeller_1045_white_reference.jpg";
import colorsReference from "@/assets/mall/propeller_1045_colors_reference.jpg";

const SITE = "https://drone-part-compass.lovable.app";

export const Route = createFileRoute("/product/$id")({
  loader: ({ params }) => {
    const product = allProducts.find((p) => p.id === params.id);
    if (!product) throw notFound();
    return { product, detail: getProductDetail(product.id) };
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) return { meta: [{ title: "상품을 찾을 수 없습니다 | 이디씨드론몰" }, { name: "robots", content: "noindex" }] };
    const { product, detail } = loaderData;
    const title = `${product.name} | 이디씨드론몰`;
    const desc = detail.temporary ? `${product.name} - ${won(product.price)}. 이디씨드론몰 드론 부품.` : detail.desc;
    return {
      meta: [
        { title }, { name: "description", content: desc },
        { property: "og:title", content: title }, { property: "og:description", content: desc },
        { property: "og:type", content: "product" }, { property: "og:url", content: `${SITE}/product/${params.id}` },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: `${SITE}/product/${params.id}` }],
      scripts: [{ type: "application/ld+json", children: JSON.stringify({
        "@context": "https://schema.org", "@type": "Product", name: product.name, description: desc,
        brand: { "@type": "Brand", name: "이디씨(EDC)" }, sku: product.id, category: `드론 부품 > ${product.cat}`,
         offers: { "@type": "Offer", price: product.price, priceCurrency: "KRW" },
         additionalProperty: detail.temporary ? [] : detail.specs.map(([name, value]) => ({ "@type": "PropertyValue", name, value })),
      }) }],
    };
  },
  notFoundComponent: () => (
    <SiteShell><p className="py-24 text-center">상품을 찾을 수 없습니다. <Link to="/" className="text-mall">쇼핑몰로</Link></p></SiteShell>
  ),
  errorComponent: () => <SiteShell><p className="py-24 text-center">상품을 불러오지 못했습니다.</p></SiteShell>,
  component: ProductPage,
});

function ProductPage() {
  const { product: p, detail: d } = Route.useLoaderData();
  const [buy, setBuy] = useState(false);
  useShopSettings();
  const soldOut = isSoldOut(p.id);

  return (
    <SiteShell>
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 md:grid-cols-2">
        <div className="aspect-square overflow-hidden rounded-lg border border-border bg-muted">
           {p.photo ? <img src={p.photo} alt={p.name} fetchPriority="high" className="h-full w-full object-contain" /> :
            <div className="grid h-full place-items-center text-3xl font-black text-muted-foreground/40">{p.cat}</div>}
        </div>
        <div>
          <Link to="/" className="text-xs text-muted-foreground hover:text-mall">쇼핑몰 › {p.cat}</Link>
          <h1 className="mt-2 text-2xl font-bold leading-snug">{p.name}</h1>
          <p className="mt-4 text-3xl font-black">{won(allProducts.find((x) => x.id === p.id)?.price ?? p.price)}</p>
          <p className="mt-1 text-sm text-muted-foreground">{p.desc}</p>
          <Separator className="my-5" />
          <dl className="grid grid-cols-[80px_1fr] gap-y-2 text-sm">
            <dt className="text-muted-foreground">판매자</dt><dd>주식회사 이디씨</dd>
            <dt className="text-muted-foreground">상품번호</dt><dd>{p.id}</dd>
          </dl>
          {soldOut ? <p className="mt-6 rounded-md bg-muted py-3 text-center font-bold text-muted-foreground">품절된 상품입니다</p> : <div className="mt-6 grid grid-cols-2 gap-2">
             <Button variant="outline" onClick={() => { addToCart(p.id); toast.success("장바구니에 담았습니다."); }} className="h-12 border-2 border-mall font-bold text-mall">장바구니</Button>
             <Button onClick={() => setBuy(true)} className="h-12 bg-mall font-bold text-mall-foreground hover:bg-mall/90">구매하기</Button>
          </div>}
        </div>
      </div>

      <article className="mx-auto max-w-3xl px-5 py-12">
        {d.temporary && <p className="mb-8 rounded-md border border-dashed border-mall p-3 text-center text-sm text-mall">아래 상세 설명은 준비 중인 임시 내용입니다. (1045 프로펠러 예시)</p>}
        <header className="text-center">
           <Badge variant="secondary">EDC DRONE PARTS</Badge>
           <h2 className="mt-4 text-4xl font-extrabold md:text-5xl">{d.headline}
            <span className="mt-2 block text-2xl font-bold text-muted-foreground">{d.subtitle}</span></h2>
          <p className="mx-auto mt-5 max-w-xl leading-relaxed text-muted-foreground">{d.desc}</p>
          <figure className="mt-8">
            <img src={whiteReference} alt="AI 생성 참고 이미지: 화이트 1045 프로펠러 한 쌍과 어댑터 링" width={1024} height={1024} loading="lazy" className="mx-auto aspect-square w-full max-w-lg rounded-lg object-contain" />
            <figcaption className="mt-3 text-xs leading-relaxed text-muted-foreground">AI 생성 참고 이미지 · 실제 상품의 형태와 구성은 다를 수 있습니다.</figcaption>
          </figure>
        </header>
         <section className="mt-16 border-y border-mall/20 bg-accent px-5 py-6" aria-labelledby="summary">
           <h2 id="summary" className="text-lg font-semibold text-accent-foreground">한 줄 요약</h2>
           <p className="mt-3 leading-relaxed">{d.summary}</p>
         </section>
        <section className="mt-16 text-center">
           <h2 className="text-3xl font-extrabold leading-snug">필요한 제품을,<br />한눈에 확인하세요.</h2>
           <p className="mt-6 font-mono text-5xl font-black text-mall">{d.bigValue}</p>
          <p className="mt-2 text-muted-foreground">{d.bigCaption}</p>
        </section>
        <section className="mt-16">
           <h2 className="text-3xl font-extrabold leading-snug">정밀한 성형으로<br />더 안정적인 비행</h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-3">
            {d.features.map(([t, x]) => (
              <li key={t}><Card className="h-full"><CardHeader><CardTitle className="text-base">{t}</CardTitle></CardHeader>
                <CardContent><p className="text-sm text-muted-foreground">{x}</p></CardContent></Card></li>
            ))}
          </ul>
        </section>
        <section className="mt-16 text-center">
           <h2 className="text-3xl font-extrabold">나만의 컬러를 선택하세요.</h2>
          <figure className="mt-8">
            <img src={colorsReference} alt="AI 생성 참고 이미지: 화이트·레드·그린 프로펠러 색상 예시" width={1280} height={768} loading="lazy" className="aspect-[5/3] w-full rounded-lg object-contain" />
            <figcaption className="mt-3 text-xs leading-relaxed text-muted-foreground">AI 생성 참고 이미지 · 실제 상품의 색상과 형태는 다를 수 있습니다.</figcaption>
          </figure>
          <div className="mt-4 flex justify-center gap-2">{d.colors.map((c) => <Badge key={c} variant="outline">{c}</Badge>)}</div>
        </section>
        <section className="mt-16">
           <h2 className="text-2xl font-extrabold">제품 사양</h2>
           <div className="mt-4 border-y border-border"><Table><TableBody>
            {d.specs.map(([k, v]) => (<TableRow key={k}><TableCell className="w-1/3 bg-muted font-semibold">{k}</TableCell><TableCell>{v}</TableCell></TableRow>))}
           </TableBody></Table></div>
        </section>
        <section className="mt-16">
           <h2 className="text-2xl font-extrabold">자주 묻는 질문</h2>
          <Accordion type="multiple" defaultValue={d.faq.map(([q]) => q)} className="mt-4">
            {d.faq.map(([q, a]) => (
              <AccordionItem key={q} value={q}><AccordionTrigger className="text-left font-bold">Q. {q}</AccordionTrigger>
                <AccordionContent className="leading-relaxed text-muted-foreground">A. {a}</AccordionContent></AccordionItem>
            ))}
          </Accordion>
        </section>
        <Separator className="mt-16" />
         <section className="mt-8 bg-muted px-5 py-6" aria-labelledby="cautions">
           <h2 id="cautions" className="text-base font-semibold">사용 시 주의사항</h2>
           <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">{d.cautions.map((c) => <li key={c}>{c}</li>)}</ul>
         </section>
      </article>
      <Checkout items={[{ p, qty: 1 }]} open={buy} onClose={() => setBuy(false)} onPaid={() => {}} />
    </SiteShell>
  );
}
