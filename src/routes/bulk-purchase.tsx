import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Copy, ExternalLink, GraduationCap, School, Users } from "lucide-react";
import { toast } from "sonner";
import { SiteShell, STORE_URL } from "@/components/site/SiteShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import drone from "@/assets/mall/drone_sky_hero.png.asset.json";

export const Route = createFileRoute("/bulk-purchase")({
  head: () => ({
    meta: [
      { title: "학교·학원 드론 부품 단체구입 안내 | 드론세상" },
      { name: "description", content: "학교·학원·교육기관의 드론 수업과 조립 실습을 위한 부품 단체구입 안내. 교육 목적, 인원, 부품 구성과 희망 일정을 정리해 드론세상에 상담하세요." },
      { property: "og:title", content: "학교·학원 드론 부품 단체구입 | 드론세상" },
      { property: "og:description", content: "드론 교육·조립 실습에 필요한 부품 구성과 수량을 정리하고 단체구입을 상담하세요." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://drone-part-compass.lovable.app/bulk-purchase" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://drone-part-compass.lovable.app/bulk-purchase" }],
  }),
  component: BulkPurchasePage,
});

function BulkPurchasePage() {
  const [institution, setInstitution] = useState("");
  const [purpose, setPurpose] = useState("");
  const [count, setCount] = useState("");
  const [date, setDate] = useState("");
  const [parts, setParts] = useState("");
  const copy = async () => {
    const message = `[드론세상 단체구입 상담]\n기관명: ${institution || "미정"}\n교육·사용 목적: ${purpose || "미정"}\n참여 인원: ${count || "미정"}${count ? "명" : ""}\n희망 수령일: ${date || "미정"}\n필요 부품·수량 및 요청사항:\n${parts || "구성 상담 요청"}\n\n판매 구성, 호환성, 견적과 납품 가능 일정을 확인 부탁드립니다.`;
    try { await navigator.clipboard.writeText(message); toast.success("상담 내용을 복사했습니다. 실제 판매처의 문의 창구에 붙여넣어 주세요."); }
    catch { toast.error("복사하지 못했습니다. 브라우저의 클립보드 권한을 확인해 주세요."); }
  };
  return <SiteShell>
    <section className="relative isolate overflow-hidden bg-mall-dark text-mall-foreground">
      <img src={drone.url} alt="드론 교육과 조립 실습을 위한 비행 드론" width={1920} height={1272} className="absolute inset-0 -z-10 h-full w-full object-cover object-right" />
      <div className="absolute inset-0 -z-10 bg-mall-dark/75" />
      <div className="mx-auto max-w-6xl px-5 py-12 sm:py-20">
        <p className="text-sm font-semibold">드론세상 · 교육기관 구매 안내</p>
        <h1 className="mt-4 text-3xl font-black leading-tight sm:text-5xl">학교·학원<br />드론 부품 단체구입</h1>
        <p className="mt-5 max-w-xl text-sm leading-relaxed sm:text-base">첫 드론 조립부터 반복 실습용 교체 부품까지.<br />수업 목적과 인원에 맞춰 필요한 구성부터 함께 확인하세요.</p>
        <Button asChild className="mt-7 bg-mall text-mall-foreground hover:bg-mall/90"><Link to="/quotation">견적서 요청</Link></Button>
      </div>
    </section>
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <section><h2 className="text-2xl font-bold">교육 현장에 맞는 부품 준비</h2>
        <div className="mt-6 grid gap-6 border-y border-border py-6 md:grid-cols-3">
          {[
            { Icon: School, title: "학교·방과후 수업", text: "드론 동아리, 창의 체험과 조립 실습에 필요한 프레임·모터·프로펠러·비행제어 부품을 확인합니다." },
            { Icon: GraduationCap, title: "학원·교육기관", text: "교육 과정과 기체 모델에 맞는 부품 구성, 실습용 수량과 교체용 예비 부품을 정리합니다." },
            { Icon: Users, title: "동아리·단체 실습", text: "개인별 또는 조별 제작 방식에 맞춰 부품 수량을 검토하고, 기존 기체와의 호환 조건을 확인합니다." },
          ].map(({ Icon, title, text }) => <div key={title}><Icon className="h-6 w-6 text-mall" /><h3 className="mt-3 font-bold">{title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p></div>)}
        </div>
      </section>
      <section className="mt-10"><h2 className="text-2xl font-bold">단체구입 진행 순서</h2><ol className="mt-5 divide-y divide-border">{[
        ["01", "수업 목적·인원 확인", "교육 대상, 조립 수준, 개인별·조별 실습 방식과 희망 수령일을 정리합니다."],
        ["02", "부품·수량 상담", "필요 상품번호와 기체 모델을 전달합니다. 정해진 부품이 없으면 구성 상담을 요청할 수 있습니다."],
        ["03", "견적·납품 조건 확인", "실제 재고, 판매 구성, 배송비, 납품 가능 일정과 필요한 거래 서류를 상담에서 확인합니다."],
        ["04", "기관 검토 후 주문", "기관의 구매 절차에 따라 견적과 조건을 검토한 뒤 주문을 진행합니다."],
      ].map(([number, title, text]) => <li key={number} className="flex gap-4 py-5"><span className="font-bold text-mall">{number}</span><div><h3 className="font-bold">{title}</h3><p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p></div></li>)}</ol></section>
      <section id="consultation" className="mt-10 scroll-mt-6 border-t-2 border-foreground pt-6">
        <h2 className="text-2xl font-bold">단체구입 상담 내용</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">작성한 내용은 자동 접수되지 않으며 이 화면에 저장하지 않습니다. 현재 스마트스토어 주소는 시연용 가상 링크이므로, 실제 판매처의 문의 창구를 별도로 확인해 주세요.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">학교·학원·기관명<Input className="mt-2" value={institution} onChange={(e) => setInstitution(e.target.value)} placeholder="기관명" /></label>
          <label className="text-sm font-medium">교육·사용 목적<Input className="mt-2" value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="예: 방과후 드론 조립 수업" /></label>
          <label className="text-sm font-medium">참여 인원<Input className="mt-2" type="number" min={1} value={count} onChange={(e) => setCount(e.target.value)} placeholder="인원 수" /></label>
          <label className="text-sm font-medium">희망 수령일<Input className="mt-2" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <label className="text-sm font-medium sm:col-span-2">필요 부품·수량 및 요청사항<Textarea className="mt-2 min-h-32" value={parts} onChange={(e) => setParts(e.target.value)} placeholder="기체 모델, 상품번호, 부품별 수량, 예비 부품, 견적서 등 필요한 서류를 적어주세요." /></label>
        </div>
        <div className="mt-5 flex flex-wrap gap-3"><Button onClick={() => void copy()} variant="outline"><Copy />상담 내용 복사</Button><Button asChild className="bg-mall text-mall-foreground hover:bg-mall/90"><a href={STORE_URL} target="_blank" rel="noreferrer">스마트스토어(가상 링크)<ExternalLink /></a></Button></div>
      </section>
      <section className="mt-10 border-t border-border pt-6"><h2 className="text-xl font-bold">구매 전 확인해 주세요</h2><ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-relaxed text-muted-foreground"><li>단체 할인, 최소 주문 수량, 배송 일정과 거래 서류 발급 여부는 상담 후 확인됩니다.</li><li>같은 분류의 부품이어도 기체와의 호환성을 보장하지 않습니다. 모델·전압·장착 규격을 확인해 주세요.</li><li>드론 실습은 담당 지도자의 안전 점검과 제조사 사용 지침에 따라 진행해 주세요.</li><li>자사몰 구매 버튼과 스마트스토어 링크는 현재 시연용입니다. 실제 판매처와 주문 조건은 별도로 확인해 주세요.</li></ul><Button asChild variant="link" className="mt-4 px-0"><Link to="/">판매 부품 둘러보기 →</Link></Button></section>
    </div>
  </SiteShell>;
}