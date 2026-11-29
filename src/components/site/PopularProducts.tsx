import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/site/ProductCard";
import type { Product } from "@/lib/shop-products";

export function PopularProducts({ products }: { products: Product[] }) {
  const [api, setApi] = useState<CarouselApi>();
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update(); query.addEventListener("change", update);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry?.isIntersecting ?? false), { threshold: 0.25 });
    if (ref.current) observer.observe(ref.current);
    return () => { query.removeEventListener("change", update); observer.disconnect(); };
  }, []);
  useEffect(() => {
    if (!api || paused || interacting || reduced || !visible) return;
    const interval = window.setInterval(() => { if (!document.hidden) api.scrollNext(); }, 3500);
    return () => window.clearInterval(interval);
  }, [api, paused, interacting, reduced, visible]);
  return <div ref={ref} className="mt-4"><Carousel opts={{ loop: true, align: "start" }} setApi={setApi} aria-label="인기 상품 슬라이드" onMouseEnter={() => setInteracting(true)} onMouseLeave={() => setInteracting(false)} onFocusCapture={() => setInteracting(true)} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false); }}>
    <div className="mb-3 flex justify-end gap-2"><Button variant="outline" size="icon" aria-label="이전 인기 상품" onClick={() => api?.scrollPrev(reduced)}><ArrowLeft /></Button><Button variant="outline" size="icon" aria-label="다음 인기 상품" onClick={() => api?.scrollNext(reduced)}><ArrowRight /></Button><Button variant="outline" size="icon" disabled={reduced} aria-label={paused || reduced ? "인기 상품 자동 재생" : "인기 상품 일시정지"} onClick={() => setPaused((value) => !value)}>{paused || reduced ? <Play /> : <Pause />}</Button></div>
    <CarouselContent className="-ml-3">{products.map((product) => <CarouselItem key={product.id} className="basis-[80%] pl-3 sm:basis-1/2 md:basis-1/3 lg:basis-[28%]"><ProductCard p={product} /></CarouselItem>)}</CarouselContent>
  </Carousel></div>;
}