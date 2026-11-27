import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

export const STORE_URL = "https://smartstore.naver.com/edc3307/best?cp=1";

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="bg-mall-dark text-mall-foreground">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-1.5 text-xs">
          <span>원하시는 드론의 모든것을 판매 합니다</span>
          <a href={STORE_URL} target="_blank" rel="noreferrer" className="opacity-80 hover:opacity-100">네이버 스마트스토어 바로가기 ↗</a>
        </div>
      </div>
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
          <Link to="/" className="text-2xl font-black tracking-tight">이디씨<span className="text-mall">드론몰</span></Link>
          <nav className="flex gap-5 text-sm font-medium">
            <Link to="/" className="hover:text-mall" activeOptions={{ exact: true }} activeProps={{ className: "text-mall" }}>쇼핑몰</Link>
            <Link to="/company" className="hover:text-mall" activeProps={{ className: "text-mall" }}>회사소개</Link>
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
            <p className="mt-2">© 2026 주식회사 이디씨. All rights reserved. · <Link to="/admin" className="hover:text-mall">관리자</Link></p>
          </div>
        </div>
      </footer>
    </div>
  );
}
