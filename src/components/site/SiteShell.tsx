import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { MessageCircle, Ticket, ArrowUp, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useCart, COUPON_CODE, COUPON_DISCOUNT, COUPON_MIN } from "@/lib/cart";
import { won } from "@/lib/shop-products";
import { Button } from "@/components/ui/button";

export const STORE_URL = "https://smartstore.naver.com/edc3307/best?cp=1";
// TODO: 실제 카카오톡 채널 주소로 교체
export const KAKAO_CHAT_URL = "https://pf.kakao.com/";

export function SiteShell({ children }: { children: ReactNode }) {
  const cart = useCart();
  const count = Object.values(cart).reduce((s, n) => s + n, 0);
  const [email, setEmail] = useState<string | null>(null);
  const [coupon, setCoupon] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setEmail(s?.user?.email ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  return (
    <div className="min-h-screen bg-background pb-24 text-foreground">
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
          <nav className="flex items-center gap-5 text-sm font-medium">
            <Link to="/" className="hover:text-mall" activeOptions={{ exact: true }} activeProps={{ className: "text-mall" }}>쇼핑몰</Link>
            <Link to="/company" className="hover:text-mall" activeProps={{ className: "text-mall" }}>회사소개</Link>
            <Link to="/cart" aria-label="장바구니" className="relative hover:text-mall">
              <ShoppingCart className="h-5 w-5" />
              {count > 0 && <span className="absolute -right-2 -top-2 grid h-4 min-w-4 place-items-center rounded-full bg-mall px-1 text-[10px] text-mall-foreground">{count}</span>}
            </Link>
          </nav>
        </div>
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

      <div className="fixed bottom-3 right-3 z-40 flex gap-2 rounded-lg border border-border bg-background p-2 shadow-md">
        <a href={KAKAO_CHAT_URL} target="_blank" rel="noreferrer" className="grid w-16 place-items-center gap-0.5 rounded-xl bg-kakao py-2 text-[11px] font-bold text-kakao-foreground shadow-md">
          <MessageCircle className="h-5 w-5" />카톡 상담
        </a>
        <button onClick={() => setCoupon(true)} className="grid w-16 place-items-center gap-0.5 rounded-xl bg-mall py-2 text-[11px] font-bold text-mall-foreground shadow-md">
          <Ticket className="h-5 w-5" />쿠폰 받기
        </button>
        <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="grid w-16 place-items-center gap-0.5 rounded-xl bg-mall-dark py-2 text-[11px] font-bold text-mall-foreground shadow-md">
          <ArrowUp className="h-5 w-5" />맨 위로
        </button>
      </div>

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
    </div>
  );
}
