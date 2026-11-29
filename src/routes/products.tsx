import { createFileRoute, Link } from "@tanstack/react-router";
import { useShopSettings } from "@/hooks/use-shop-settings";
import { allProducts, categories, isHidden } from "@/lib/shop-products";
import { SiteShell } from "@/components/site/SiteShell";
import { ProductCard } from "@/components/site/ProductCard";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

export const Route = createFileRoute("/products")({
  validateSearch: (search: Record<string, unknown>) => ({
    category: typeof search["category"] === "string" && categories.includes(search["category"]) ? search["category"] : "",
    q: typeof search["q"] === "string" ? search["q"] : "",
    sort: search["sort"] === "price-asc" || search["sort"] === "price-desc" ? search["sort"] : "recommended",
    page: Number.isInteger(Number(search["page"])) && Number(search["page"]) > 0 ? Number(search["page"]) : 1,
  }),
  head: () => ({ meta: [
    { title: "전체상품·드론 부품 카테고리 | 이디씨드론몰" },
    { name: "description", content: "프로펠러, 모터·마운트, FC·비행제어, 프레임과 카메라 등 이디씨드론몰 드론 부품을 카테고리별로 찾아보세요." },
    { property: "og:title", content: "드론 부품 전체상품 | 이디씨드론몰" },
    { property: "og:description", content: "드론 부품 카테고리별 상품 목록과 모델 검색" },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    { property: "og:url", content: "https://drone-part-compass.lovable.app/products" },
  ], links: [{ rel: "canonical", href: "https://drone-part-compass.lovable.app/products" }] }),
  component: ProductsPage,
});

function ProductsPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  useShopSettings();
  const rows = allProducts.filter((p) => !isHidden(p.id) && (!search.category || p.cat === search.category) && `${p.name} ${p.id} ${p.desc}`.toLowerCase().includes(search.q.trim().toLowerCase()));
  if (search.sort === "price-asc") rows.sort((a,b) => a.price - b.price);
  if (search.sort === "price-desc") rows.sort((a,b) => b.price - a.price);
  const pageCount = Math.max(1, Math.ceil(rows.length / 20));
  const currentPage = Math.min(search.page, pageCount);
  const visible = rows.slice((currentPage-1)*20, currentPage*20);
  return <SiteShell><div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
    <nav aria-label="현재 위치" className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><Link to="/">홈</Link><ChevronRight className="h-3 w-3" /><Link to="/products" search={{ category: "", q: "", sort: "recommended", page: 1 }}>전체상품</Link>{search.category && <><ChevronRight className="h-3 w-3" /><span>{search.category}</span></>}</nav>
    <h1 className="mt-6 break-words text-3xl font-bold">{search.q ? `‘${search.q}’ 검색 결과` : search.category || "전체상품"}</h1>
    <div className="mt-7 grid gap-6 lg:grid-cols-[180px_minmax(0,1fr)]">
      <aside><h2 className="border-b-2 border-foreground pb-3 font-bold">상품 카테고리</h2><nav aria-label="상품 카테고리" className="mt-2 grid grid-cols-2 gap-x-3 lg:grid-cols-1">{["", ...categories].map((category) => <Link key={category} to="/products" search={{ category, q: "", sort: "recommended", page: 1 }} className={`border-b border-border py-3 text-sm ${search.category === category ? "font-bold text-mall" : "text-muted-foreground hover:text-mall"}`}>{category || "전체상품"}</Link>)}</nav></aside>
      <main className="min-w-0"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4"><p className="text-sm">총 <strong>{rows.length}</strong>개 상품</p><label className="flex items-center gap-2 text-xs text-muted-foreground">상품 정렬<select aria-label="상품 정렬" value={search.sort} onChange={(e) => { void navigate({ search: { ...search, sort: e.target.value, page: 1 } }); }} className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"><option value="recommended">기본순</option><option value="price-asc">낮은 가격순</option><option value="price-desc">높은 가격순</option></select></label></div>
      {visible.length > 0 ? <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">{visible.map((p) => <ProductCard p={p} key={p.id} />)}</div> : <div className="py-16 text-center"><p className="text-muted-foreground">검색한 상품이 없습니다.</p><Button asChild variant="outline" className="mt-5"><Link to="/products" search={{ category: "", q: "", sort: "recommended", page: 1 }}>전체상품 보기</Link></Button></div>}
      {pageCount>1 && <nav aria-label="상품 페이지" className="mt-8 flex items-center justify-center gap-3"><Button variant="outline" size="icon" aria-label="이전 상품 페이지" disabled={currentPage===1} onClick={() => { void navigate({ search: { ...search, page: currentPage-1 } }); }}><ChevronLeft /></Button><span className="text-sm tabular-nums">{currentPage} / {pageCount}</span><Button variant="outline" size="icon" aria-label="다음 상품 페이지" disabled={currentPage===pageCount} onClick={() => { void navigate({ search: { ...search, page: currentPage+1 } }); }}><ChevronRight /></Button></nav>}
      </main>
    </div>
  </div></SiteShell>;
}