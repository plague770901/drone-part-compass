import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import monthly from "@/assets/mall/drone_parts_monthly.jpg";
import classroom from "@/assets/mall/drone_school_workshop.jpg";
import drone from "@/assets/mall/drone_sky_hero.png.asset.json";

const slides = [
  { image: monthly, alt: "드론 프레임과 모터, 프로펠러, 비행제어 부품의 AI 생성 참고 사진", eyebrow: "MONTHLY PROMOTION", title: "이달의 프로모션", desc: "드론 조립과 교체에 필요한 부품을 만나보세요.", note: "프로모션 후보 상품 · 별도 할인 및 행사 기간 미확정", action: "이달의 상품 보기", caption: "AI 생성 참고 이미지 · 실제 판매 구성과 다를 수 있습니다." },
  { image: classroom, alt: "교육용 드론을 조립하는 AI 생성 참고 사진", eyebrow: "SCHOOL & ACADEMY", title: "학교·학원 단체구입", desc: "수업 인원과 실습 목적에 맞춘 부품 구성, 단체상담과 견적서 요청을 준비하세요.", note: "재고·견적·납품 가능 일정은 상담 후 확인됩니다.", action: "단체상담 · 견적서 요청", caption: "AI 생성 참고 이미지 · 실제 교육 현장 사진이 아닙니다." },
  { image: drone.url, alt: "푸른 하늘을 비행하는 드론", eyebrow: "EDC DRONE MALL", title: "드론 제작의 시작", desc: "프레임부터 모터, 프로펠러, 비행제어 부품까지. 이디씨드론몰에서 찾아보세요.", note: "드론 조립·교체용 부품", action: "부품 둘러보기", caption: "" },
];

export function ShopHero() {
  const [api, setApi] = useState<CarouselApi>();
  const [selected, setSelected] = useState(0);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(query.matches);
    update(); query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (!api) return;
    const select = () => setSelected(api.selectedScrollSnap());
    select(); api.on("select", select);
    return () => { api.off("select", select); };
  }, [api]);
  useEffect(() => {
    if (!api || paused || interacting || reduceMotion) return;
    const interval = window.setInterval(() => { if (!document.hidden) api.scrollNext(); }, 5000);
    return () => window.clearInterval(interval);
  }, [api, paused, interacting, reduceMotion]);
  return <Carousel opts={{ loop: true }} setApi={setApi} aria-label="이디씨드론몰 프로모션" className="bg-mall-dark text-mall-foreground" onMouseEnter={() => setInteracting(true)} onMouseLeave={() => setInteracting(false)} onFocusCapture={() => setInteracting(true)} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false); }}>
    <CarouselContent className="ml-0">{slides.map((slide, index) => <CarouselItem key={slide.title} className="pl-0" aria-label={`${index + 1} / ${slides.length}`} aria-hidden={selected !== index} inert={selected !== index}>
      <section className="relative isolate flex h-[500px] items-center overflow-hidden sm:h-[520px]">
        <img src={slide.image} alt={slide.alt} width={1600} height={800} loading={index === 0 ? "eager" : "lazy"} fetchPriority={index === 0 ? "high" : "auto"} className="absolute inset-0 -z-10 h-full w-full object-cover object-[65%_center]" />
        <div className="absolute inset-0 -z-10 bg-mall-dark/10" />
        <div className="hero-copy mx-auto w-full max-w-6xl px-5 pb-16 pt-8 sm:px-8">
          <p className="text-xs font-semibold">{slide.eyebrow}</p>
          {index === 0 ? <><h1 className="mt-3 text-lg font-bold">이디씨드론몰</h1><h2 className="mt-2 text-3xl font-black leading-tight sm:text-5xl">{slide.title}</h2></> : <h2 className="mt-5 text-3xl font-black leading-tight sm:text-5xl">{slide.title}</h2>}
          <p className="mt-5 max-w-lg text-sm leading-relaxed sm:text-lg">{slide.desc}</p>
          <p className="mt-3 max-w-lg text-xs leading-relaxed opacity-80">{slide.note}</p>
          <Button asChild className="mt-6 h-auto min-h-11 max-w-full whitespace-normal bg-mall px-5 py-3 text-sm font-bold text-mall-foreground hover:bg-mall/90">
            {index === 1 ? <Link to="/bulk-purchase">{slide.action}<ArrowRight /></Link> : <a href={index === 0 ? "#monthly-picks" : "#products"}>{slide.action}<ArrowRight /></a>}
          </Button>
          {slide.caption && <p className="mt-4 max-w-lg text-[10px] leading-relaxed opacity-70">{slide.caption}</p>}
        </div>
      </section>
    </CarouselItem>)}</CarouselContent>
    <div className="hero-copy absolute bottom-5 left-3 right-3 flex items-center justify-between gap-1 sm:left-8 sm:right-8">
      <div className="flex shrink-0 gap-0 sm:gap-2">{slides.map((slide, index) => <Button key={slide.title} variant="ghost" size="icon" className="h-8 w-7 text-mall-foreground hover:bg-mall-foreground/15 hover:text-mall-foreground sm:w-8" aria-label={`${slide.title} 슬라이드`} aria-current={selected === index ? "true" : undefined} onClick={() => api?.scrollTo(index, reduceMotion)}><span className={`h-2 rounded-full ${selected === index ? "w-6 bg-mall" : "w-2 bg-mall-foreground/50"}`} /></Button>)}</div>
      <div className="flex shrink-0 items-center gap-0 sm:gap-1"><span className="mr-1 whitespace-nowrap text-xs tabular-nums sm:mr-2">{selected + 1} / {slides.length}</span><Button variant="ghost" size="icon" aria-label="이전 배너" className="h-8 w-8 text-mall-foreground hover:bg-mall-foreground/15 hover:text-mall-foreground" onClick={() => api?.scrollPrev(reduceMotion)}><ArrowLeft /></Button><Button variant="ghost" size="icon" aria-label="다음 배너" className="h-8 w-8 text-mall-foreground hover:bg-mall-foreground/15 hover:text-mall-foreground" onClick={() => api?.scrollNext(reduceMotion)}><ArrowRight /></Button><Button variant="ghost" size="icon" aria-label={paused || reduceMotion ? "자동 재생 시작" : "자동 재생 일시정지"} disabled={reduceMotion} className="h-8 w-8 text-mall-foreground hover:bg-mall-foreground/15 hover:text-mall-foreground" onClick={() => setPaused((value) => !value)}>{paused || reduceMotion ? <Play /> : <Pause />}</Button></div>
    </div>
  </Carousel>;
}