import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, Check, ExternalLink, ShoppingCart } from "lucide-react";
import { Checkout } from "@/components/site/Checkout";
import { addToCart } from "@/lib/cart";
import { SiteShell } from "@/components/site/SiteShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import { allProducts, isHidden, isSoldOut, won } from "@/lib/shop-products";
import { useShopSettings } from "@/hooks/use-shop-settings";
import { getProductDetail, productStructuredData, SHOP_ORIGIN } from "@/lib/product-detail";
import { SELLER_NAME } from "@/lib/site-info";
import whiteReference from "@/assets/mall/propeller_1045_white_reference.jpg";
import colorsReference from "@/assets/mall/propeller_1045_colors_reference.jpg";

export const Route = createFileRoute("/product/$id")({
  loader: ({ params }) => {
    const product = allProducts.find((p) => p.id === params.id);
    if (!product) throw notFound();
    return { product, detail: getProductDetail(product.id) };
  },
  head: ({ params, loaderData }) => {
    const title = loaderData ? `${loaderData.product.name} · ${params.id} | 드론세상` : "상품 정보 확인 불가 | 드론세상";
    const desc = loaderData?.detail.desc ?? "요청하신 상품 정보를 확인할 수 없습니다.";
    return {
      meta: [
        { title }, { name: "description", content: desc },
        { property: "og:title", content: title }, { property: "og:description", content: desc },
        { property: "og:type", content: "product" }, { property: "og:url", content: `${SHOP_ORIGIN}/product/${params.id}` },
        { name: "twitter:card", content: "summary_large_image" },
        ...(!loaderData || loaderData.detail.temporary ? [{ name: "robots", content: "noindex, follow" }] : []),
      ],
      links: [{ rel: "canonical", href: `${SHOP_ORIGIN}/product/${params.id}` }],
      scripts: loaderData && !loaderData.detail.temporary ? [{ type: "application/ld+json", children: JSON.stringify(productStructuredData(loaderData.product, loaderData.detail)) }] : [],
    };
  },
  notFoundComponent: () => <SiteShell><p className="py-24 text-center">상품을 찾을 수 없습니다. <Link to="/" className="text-mall">쇼핑몰로</Link></p></SiteShell>,
  errorComponent: () => <SiteShell><p className="py-24 text-center">상품을 불러오지 못했습니다.</p></SiteShell>,
  component: ProductPage,
});

function ProductPage() {
  const { product: p, detail: d } = Route.useLoaderData();
  const [buy, setBuy] = useState(false);
  useShopSettings();
  const current = allProducts.find((item) => item.id === p.id) ?? p;
  const related = allProducts.filter((item) => item.id !== p.id && item.cat === p.cat && !isHidden(item.id)).slice(0, 3);
  const soldOut = isSoldOut(p.id);
  return (
    <SiteShell>
      <div className="mx-auto max-w-6xl px-4 pt-6">
        <Button asChild variant="ghost" size="sm"><Link to="/"><ArrowLeft />쇼핑몰</Link></Button>
        <div className="grid gap-8 py-6 md:grid-cols-2">
          <div className="aspect-square overflow-hidden rounded-lg border border-border bg-muted">
            {p.photo ? <img src={p.photo} alt={p.name} fetchPriority="high" width={640} height={640} className="h-full w-full object-contain" /> : <div className="grid h-full place-items-center text-muted-foreground">상품 사진 준비 중</div>}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap gap-2"><Badge variant="secondary">{p.cat}</Badge><Badge variant="outline">{p.id}</Badge>{d.temporary && <Badge variant="outline">예시 상품</Badge>}</div>
            <h1 className="mt-4 break-words text-2xl font-bold leading-snug">{p.name}</h1>
            <p className="mt-4 leading-relaxed text-muted-foreground">{d.summary}</p>
            <p className="mt-6 text-3xl font-black">{won(current.price)}</p>
            <p className="mt-1 text-sm text-muted-foreground">{p.desc}</p>
            <Separator className="my-5" />
            <dl className="grid grid-cols-[80px_minmax(0,1fr)] gap-y-2 text-sm"><dt className="text-muted-foreground">판매자</dt><dd>{SELLER_NAME} (가상)</dd><dt className="text-muted-foreground">등록명</dt><dd>{d.headline}</dd></dl>
            {soldOut ? <p className="mt-6 bg-muted py-3 text-center font-bold text-muted-foreground">품절된 상품입니다</p> : <div className="mt-6 grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={() => { addToCart(p.id); toast.success("장바구니에 담았습니다."); }} className="h-12 border-mall font-bold text-mall"><ShoppingCart />장바구니</Button>
              <Button onClick={() => setBuy(true)} className="h-12 bg-mall font-bold text-mall-foreground hover:bg-mall/90">구매하기</Button>
            </div>}
            <p className="mt-3 text-xs text-muted-foreground">가상 결제 · 실제 금액이 청구되지 않습니다. 배송비 별도 확인.</p>
          </div>
        </div>
      </div>
      <article className="mx-auto max-w-3xl px-5 py-10">
        <header className="border-t-2 border-foreground pt-8">
          <p className="text-sm font-semibold text-mall">{d.subtitle} / {p.id}</p>
          <h2 className="mt-2 break-words text-3xl font-extrabold">{d.headline} 상세 정보</h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">{d.desc}</p>
        </header>
        <section className="mt-8 border-y border-border bg-accent px-5 py-6" aria-labelledby="summary">
          <h2 id="summary" className="font-bold">상품 한눈에 보기</h2><p className="mt-3 leading-relaxed">{d.summary}</p>
        </section>
        <section className="mt-12" aria-labelledby="specs">
          <h2 id="specs" className="text-2xl font-bold">제품 사양</h2>
          <div className="mt-4 border-y border-border"><Table><TableBody>{d.specs.map(([k, v]) => <TableRow key={k}><TableCell className="w-1/3 whitespace-normal bg-muted font-semibold">{k}</TableCell><TableCell className="whitespace-normal break-words">{v}</TableCell></TableRow>)}</TableBody></Table></div>
          <p className="mt-4 border-l-2 border-mall pl-4 text-sm leading-relaxed text-muted-foreground">{d.notice}</p>
        </section>
        <section className="mt-12"><h2 className="text-2xl font-bold">용도와 구매 전 확인사항</h2><dl className="mt-5 divide-y divide-border">{d.features.map(([t, x]) => <div key={t} className="grid gap-2 py-4 sm:grid-cols-[150px_minmax(0,1fr)]"><dt className="flex items-start gap-2 font-semibold"><Check className="mt-1 h-4 w-4 shrink-0 text-mall" />{t}</dt><dd className="leading-relaxed text-muted-foreground">{x}</dd></div>)}</dl></section>
        {d.gallery.length > 0 && <section className="mt-12" aria-labelledby="product-photos"><h2 id="product-photos" className="text-2xl font-bold">{d.headline} 상품 사진</h2>{d.gallery.map((photo) => <figure key={photo.url} className="mt-6"><img src={photo.url} alt={photo.alt} loading="lazy" width={800} height={800} className="mx-auto max-h-[640px] w-full object-contain" /><figcaption className="mt-3 text-xs leading-relaxed text-muted-foreground">{photo.caption}</figcaption></figure>)}</section>}
        {d.showPropellerReference && <section className="mt-12"><h2 className="text-2xl font-bold">1045 프로펠러 형태·색상 참고</h2>
          <figure className="mt-6"><img src={whiteReference} alt="AI 생성 참고 이미지: 화이트 1045 프로펠러 한 쌍과 어댑터 링" width={1024} height={1024} loading="lazy" className="mx-auto aspect-square w-full max-w-lg rounded-lg object-contain" /><figcaption className="mt-3 text-xs leading-relaxed text-muted-foreground">AI 생성 참고 이미지 · 실제 상품의 형태와 구성은 다를 수 있습니다.</figcaption></figure>
          <figure className="mt-8"><img src={colorsReference} alt="AI 생성 참고 이미지: 화이트·레드·그린 프로펠러 색상 예시" width={1280} height={768} loading="lazy" className="aspect-[5/3] w-full rounded-lg object-contain" /><figcaption className="mt-3 text-xs leading-relaxed text-muted-foreground">AI 생성 참고 이미지 · 판매 색상은 확인 필요하며 실제 색상과 형태는 다를 수 있습니다.</figcaption></figure>
        </section>}
        <section className="mt-12"><h2 className="text-2xl font-bold">{d.headline} 자주 묻는 질문</h2><Accordion type="multiple" defaultValue={d.faq.map(([q]) => q)} className="mt-4">{d.faq.map(([q, a]) => <AccordionItem key={q} value={q}><AccordionTrigger className="text-left font-bold">{q}</AccordionTrigger><AccordionContent className="leading-relaxed text-muted-foreground">{a}</AccordionContent></AccordionItem>)}</Accordion></section>
        <section className="mt-12 bg-muted px-5 py-6"><h2 className="font-semibold">사용 시 주의사항</h2><ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">{d.cautions.map((c) => <li key={c}>{c}</li>)}</ul></section>
        <section className="mt-10 border-t border-border pt-6"><h2 className="font-semibold">정보 출처</h2><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d.source.label}{d.source.date && ` · 자료 기준일 ${d.source.date}`}</p>{d.source.url && <Button variant="link" asChild className="mt-2 h-auto whitespace-normal px-0"><a href={d.source.url} target="_blank" rel="noreferrer">원본 상품·스토어 확인<ExternalLink /></a></Button>}<p className="mt-2 text-xs text-muted-foreground">기재 정보는 제공 자료 기준이며 현재 옵션·재고·배송 조건과 다를 수 있습니다.</p></section>
        {related.length > 0 && <section className="mt-12"><h2 className="text-xl font-bold">같은 분류 상품</h2><ul className="mt-4 divide-y divide-border">{related.map((item) => <li key={item.id} className="py-3"><Link to="/product/$id" params={{ id: item.id }} className="flex items-center gap-4 hover:text-mall">{item.photo && <img src={item.photo} alt="" width={64} height={64} loading="lazy" className="h-16 w-16 shrink-0 rounded bg-muted object-contain" />}<span className="text-sm">{item.name}<span className="mt-1 block text-xs text-muted-foreground">{item.id} · 호환성 별도 확인</span></span></Link></li>)}</ul></section>}
      </article>
      <Checkout items={[{ p: current, qty: 1 }]} open={buy} onClose={() => setBuy(false)} onPaid={() => {}} />
    </SiteShell>
  );
}
