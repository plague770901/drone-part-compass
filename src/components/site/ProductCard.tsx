import { Link } from "@tanstack/react-router";
import { ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { addToCart } from "@/lib/cart";
import { isSoldOut, won, type Product } from "@/lib/shop-products";

export function ProductCard({ p }: { p: Product }) {
  return <article className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-card">
    <Link to="/product/$id" params={{ id: p.id }} className="block aspect-square overflow-hidden bg-muted">{p.photo ? <img src={p.photo} alt={p.name} loading="lazy" width={400} height={400} className="h-full w-full object-contain" /> : <div className="grid h-full place-items-center p-4 text-center text-sm text-muted-foreground">{p.cat}<br />사진 준비 중</div>}</Link>
    <div className="flex flex-1 flex-col p-3"><Link to="/product/$id" params={{ id: p.id }} className="hover:text-mall"><h3 className="line-clamp-2 text-sm font-medium">{p.name}</h3></Link><p className="mt-2 text-xs text-muted-foreground">{p.desc}</p>{p.id.startsWith("DP-") && <p className="mt-1 text-xs text-muted-foreground">예시 상품</p>}<div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4"><span className="whitespace-nowrap font-bold">{won(p.price)}</span>{isSoldOut(p.id) ? <span className="text-xs text-muted-foreground">품절</span> : <Button variant="outline" size="icon" aria-label={`${p.name} 장바구니 담기`} title="장바구니 담기" className="h-8 w-8 shrink-0" onClick={() => { addToCart(p.id); toast.success("장바구니에 담았습니다."); }}><ShoppingCart className="h-4 w-4" /></Button>}</div></div>
  </article>;
}