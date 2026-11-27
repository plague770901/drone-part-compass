import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link to="/company" className="text-lg font-bold">EDC <span className="text-primary">DRONE</span></Link>
          <nav className="flex gap-4 text-sm">
            <Link to="/company" className="hover:text-primary" activeProps={{ className: "text-primary" }}>회사소개</Link>
            <Link to="/shop" className="hover:text-primary" activeProps={{ className: "text-primary" }}>쇼핑몰</Link>
          </nav>
        </div>
      </header>
      {children}
      <footer className="mt-16 border-t border-border">
        <div className="mx-auto max-w-6xl px-4 py-6 text-xs text-muted-foreground">주식회사 이디씨 · 강원특별자치도 평창군 대관령면 · © 2026 EDC</div>
      </footer>
    </div>
  );
}
