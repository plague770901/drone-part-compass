import { Link, useNavigate } from "@tanstack/react-router";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { MessageCircle, Ticket, ArrowUp, ShoppingCart, FileText, Menu, Search, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useCart, COUPON_CODE, COUPON_DISCOUNT, COUPON_MIN } from "@/lib/cart";
import { won, categories } from "@/lib/shop-products";
import { Button } from "@/components/ui/button";
import couponImage from "@/assets/mall/drone_parts_monthly.jpg";

export const STORE_URL = "https://smartstore.naver.com/edc3307/best?cp=1";
// TODO: 실제 카카오톡 채널 주소로 교체
export const KAKAO_CHAT_URL = "https://pf.kakao.com/";
const CouponContext = createContext<(() => void) | null>(null);
export function CouponBanner() {
  const open = useContext(CouponContext);
  return <section aria-label="쿠폰받기 배너" className="my-10 grid overflow-hidden border-y border-mall/20 bg-mall text-mall-foreground lg:grid-cols-[1fr_38%]"><div className="flex flex-wrap items-center justify-between gap-5 px-5 py-8 sm:px-8"><div><p className="text-xs font-semibold">EDC DRONE MALL COUPON</p><h2 className="mt-2 text-2xl font-black">쿠폰 받고 부품 준비하세요</h2><p className="mt-3 text-sm">{won(COUPON_MIN)} 이상 구매 시 {won(COUPON_DISCOUNT)} 할인</p><p className="mt-2 text-xs opacity-80">자사몰 가상 결제에 적용되는 쿠폰입니다.</p></div><Button onClick={() => open?.()} variant="outline" className="h-12 border-mall-foreground bg-mall-foreground px-6 font-bold text-mall hover:bg-mall-foreground/90 hover:text-mall"><Ticket />쿠폰받기</Button></div><figure className="relative m-0 h-48 lg:h-full lg:min-h-56"><img src={couponImage} alt="프레임·모터·프로펠러 등 드론 조립 부품의 AI 생성 참고 이미지" loading="lazy" className="h-full w-full object-cover" /><figcaption className="absolute bottom-0 inset-x-0 bg-mall/90 px-3 py-2 text-[10px]">AI 생성 참고 이미지 · 실제 판매 구성과 다를 수 있습니다.</figcaption></figure></section>;
}

export function SiteShell({ children }: { children: ReactNode }) {
  const cart = useCart();
  const count = Object.values(cart).reduce((s, n) => s + n, 0);
  const [email, setEmail] = useState<string | null>(null);
  const [coupon, setCoupon] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setEmail(s?.user?.email ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  return (
    <CouponContext.Provider value={() => setCoupon(true)}><div className="min-h-screen bg-background pb-24 pr-24 text-foreground sm:pr-32">
      <div className="bg-mall-dark text-mall-foreground">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-1.5 text-xs">
          <span className="truncate">원하시는 드론의 모든것을 판매 합니다</span>
          <div className="flex shrink-0 gap-3">
            <Button asChild variant="link" className="h-auto p-0 text-xs text-mall-foreground"><Link to="/mall-admin">관리자</Link></Button>
            {email ? (
              <button onClick={async () => { await supabase.auth.signOut(); toast.success("로그아웃되었습니다."); navigate({ to: "/" }); }} className="opacity-80 hover:opacity-100">로그아웃</button>
            ) : (
              <Link to="/login" className="opacity-80 hover:opacity-100">로그인 · 회원가입</Link>
            )}
            <a href={STORE_URL} target="_blank" rel="noreferrer" className="hidden opacity-80 hover:opacity-100 sm:inline">스마트스토어 ↗</a>
          </div>
        </div>
      </div>
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <Link to="/" className="text-2xl font-black">이디씨<span className="text-mall">드론몰</span></Link>
          <form role="search" className="order-last flex w-full min-w-0 items-center border-b-2 border-mall sm:order-none sm:max-w-sm sm:flex-1" onSubmit={(event) => { event.preventDefault(); void navigate({ to: "/products", search: { category: "", q: query.trim(), sort: "recommended", page: 1 } }); }}><input aria-label="상품 검색" placeholder="상품명·모델번호 검색" value={query} onChange={(e) => setQuery(e.target.value)} className="min-w-0 flex-1 bg-background px-2 py-2 text-sm outline-none" /><Button type="submit" variant="ghost" size="icon" aria-label="검색"><Search className="h-5 w-5" /></Button></form>
          <nav className="flex items-center gap-5 text-sm font-medium">
            <Link to="/" className="hover:text-mall" activeOptions={{ exact: true }} activeProps={{ className: "text-mall" }}>쇼핑몰</Link>
            <Link to="/company" className="hover:text-mall" activeProps={{ className: "text-mall" }}>회사소개</Link>
            <Link to="/cart" aria-label="장바구니" className="relative hover:text-mall">
              <ShoppingCart className="h-5 w-5" />
              {count > 0 && <span className="absolute -right-2 -top-2 grid h-4 min-w-4 place-items-center rounded-full bg-mall px-1 text-[10px] text-mall-foreground">{count}</span>}
            </Link>
          </nav>
        </div>
        <div className="relative border-t border-border"><nav aria-label="쇼핑몰 상품 메뉴" className="mx-auto flex max-w-6xl items-center gap-5 overflow-x-auto px-4 text-sm"><Button variant="ghost" className="shrink-0 rounded-none px-0 text-sm font-bold" aria-expanded={menuOpen} aria-controls="shop-category-menu" onClick={() => setMenuOpen((value) => !value)}>{menuOpen ? <X /> : <Menu />}전체 카테고리</Button><Link to="/products" search={{ category: "", q: "", sort: "recommended", page: 1 }} className="shrink-0 py-4 font-bold hover:text-mall">전체상품</Link>{["프로펠러", "모터·마운트", "FC·비행제어", "프레임", "카메라"].map((category) => <Link key={category} to="/products" search={{ category, q: "", sort: "recommended", page: 1 }} className="shrink-0 py-4 hover:text-mall">{category}</Link>)}<Link to="/bulk-purchase" className="shrink-0 py-4 hover:text-mall">학교·학원 단체구입</Link></nav>
        {menuOpen && <nav id="shop-category-menu" aria-label="전체 카테고리 메뉴" className="absolute left-0 right-0 top-full z-50 grid grid-cols-2 gap-x-5 border-b border-border bg-background px-5 py-5 shadow-md sm:grid-cols-4">{categories.map((category) => <Link key={category} to="/products" search={{ category, q: "", sort: "recommended", page: 1 }} onClick={() => setMenuOpen(false)} className="border-b border-border py-3 text-sm hover:text-mall">{category}</Link>)}</nav>}</div>
      </header>
      {children}
      <footer className="mt-16 border-t border-border bg-muted/40">
        <div className="mx-auto grid max-w-6xl gap-4 px-4 py-8 text-xs text-muted-foreground sm:grid-cols-2">
          <div>
            <p className="text-sm font-bold text-foreground">이디씨드론몰</p>
            <p className="mt-2">상호명 주식회사 이디씨 · 대표자 남효순</p>
            <p>강원특별자치도 평창군 대관령면</p>
          </div>
          <div className="sm:text-right">
            <a href={STORE_URL} target="_blank" rel="noreferrer" className="hover:text-mall">네이버 스마트스토어 이디씨드론몰 ↗</a>
            <p className="mt-2">© 2026 주식회사 이디씨. All rights reserved. · <Link to="/mall-admin" className="hover:text-mall">쇼핑몰 관리자</Link> · <Link to="/admin" className="hover:text-mall">부품 공동관리</Link></p>
          </div>
        </div>
      </footer>

      <nav aria-label="상담 및 쿠폰" className="fixed right-2 top-1/2 z-40 flex -translate-y-1/2 flex-col gap-2 sm:right-3">
        <Button asChild className="h-20 w-20 flex-col gap-2 rounded-lg bg-kakao p-1 text-xs font-bold text-kakao-foreground shadow-md hover:bg-kakao/90 sm:h-24 sm:w-24 sm:text-sm [&_svg]:size-7 sm:[&_svg]:size-8">
        <a href={KAKAO_CHAT_URL} target="_blank" rel="noreferrer">
          <MessageCircle className="h-5 w-5" />카톡 상담
        </a>
        </Button>
        <Button onClick={() => setCoupon(true)} className="h-20 w-20 flex-col gap-2 rounded-lg bg-mall p-1 text-xs font-bold text-mall-foreground shadow-md hover:bg-mall/90 sm:h-24 sm:w-24 sm:text-sm [&_svg]:size-7 sm:[&_svg]:size-8">
          <Ticket className="h-5 w-5" />쿠폰 받기
        </Button>
        <Button asChild variant="outline" className="h-20 w-20 flex-col gap-2 rounded-lg border-border bg-background p-1 text-xs font-bold text-foreground shadow-md sm:h-24 sm:w-24 sm:text-sm [&_svg]:size-7 sm:[&_svg]:size-8">
          <Link to="/quotation" aria-label="견적서 요청"><FileText className="h-5 w-5" /><span className="text-center leading-tight">견적서 요청</span></Link>
        </Button>
      </nav>
        <Button onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })} className="fixed bottom-3 right-2 z-40 h-16 w-16 flex-col gap-1 rounded-lg bg-mall-dark p-1 text-[11px] font-bold text-mall-foreground shadow-md hover:bg-mall-dark/90 sm:right-3">
          <ArrowUp className="h-5 w-5" />맨 위로
        </Button>

      {coupon && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" onClick={() => setCoupon(false)}>
          <div className="w-full max-w-xs rounded-lg bg-card p-5 text-center" onClick={(e) => e.stopPropagation()}>
            <p className="text-sm text-muted-foreground">이디씨드론몰 할인 쿠폰</p>
            <p className="mt-2 text-3xl font-black text-mall">{won(COUPON_DISCOUNT)}</p>
            <p className="mt-1 text-xs text-muted-foreground">{won(COUPON_MIN)} 이상 구매 시 사용</p>
            <p className="mt-4 rounded-md border-2 border-dashed border-mall py-2 font-mono text-lg font-bold">{COUPON_CODE}</p>
            <button onClick={() => { navigator.clipboard?.writeText(COUPON_CODE); toast.success("쿠폰 코드를 복사했습니다. 결제 화면에 입력하세요."); setCoupon(false); }} className="mt-4 w-full rounded-md bg-mall py-2 text-sm font-bold text-mall-foreground">쿠폰 코드 복사</button>
          </div>
        </div>
      )}
    </div></CouponContext.Provider>
  );
}
