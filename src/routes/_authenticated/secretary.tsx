import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

type Status = "사용 중" | "일부 사용" | "준비 중";
const modules: { no: string; name: string; desc: string; status: Status }[] = [
  { no: "4.1", name: "경영관리", desc: "매입매출·손익·자금 현황과 대표이사 의사결정 자료", status: "준비 중" },
  { no: "4.2", name: "드론·부품 재고관리", desc: "공동 재고·사진, 대체 부품, 변경 이력과 주간 AI 요약", status: "사용 중" },
  { no: "4.3", name: "부품 검색·구매", desc: "모델·규격 검색, 구매처 비교표와 발주 요청", status: "일부 사용" },
  { no: "4.4", name: "생산·조립·양산화", desc: "모델별 BOM, 생산 가능 대수, 부족품과 제조원가", status: "준비 중" },
  { no: "4.5", name: "나라장터 통합 검색", desc: "부품·기능 조합 검색, 일치율 비교, 입찰·계약 일정", status: "준비 중" },
  { no: "4.6", name: "혁신시제품 신청", desc: "공고 분석, 유형 비교, 제출서류 체크리스트", status: "일부 사용" },
  { no: "4.7", name: "정부지원사업·R&D", desc: "신청 가능 사업, 중복지원 검토, 사업비 집행·정산", status: "준비 중" },
  { no: "4.8", name: "회계·세무관리", desc: "세금계산서·증빙 대조, 자금일보, 신고 일정", status: "준비 중" },
  { no: "4.9", name: "급여·4대보험·인사", desc: "급여대장, 보험료, 근태·연차 관리", status: "준비 중" },
  { no: "4.10", name: "고객 문의·리뷰 응대", desc: "답변 초안, 견적·거래명세, 납품·배송 관리", status: "준비 중" },
  { no: "4.11", name: "드론 임대·반납", desc: "예약 달력, 중복 예약 방지, 반납 점검·정산", status: "준비 중" },
  { no: "4.12", name: "수리·A/S", desc: "접수, 사용 부품 재고 연계, 완료 검사·이력", status: "준비 중" },
  { no: "4.13", name: "문서 작성·대표이사 보고", desc: "공문·계약·보고서·PPT 초안과 일정·마감 관리", status: "일부 사용" },
  { no: "4.14", name: "엑셀·업무 자동화", desc: "맞춤 엑셀, 보고 자동화, 공고 모니터링", status: "일부 사용" },
];

export const Route = createFileRoute("/_authenticated/secretary")({
  beforeLoad: async ({ context }) => {
    const { data } = await supabase.rpc("has_role", { _user_id: (context as { user: { id: string } }).user.id, _role: "admin" });
    if (!data) throw redirect({ to: "/admin" });
  },
  head: () => ({
    meta: [
      { title: "EDC AI 경영비서 업무 메뉴 | 주식회사 이디씨" },
      { name: "description", content: "주식회사 이디씨 경영비서 14개 업무의 사용 현황과 바로가기" },
      { property: "og:title", content: "EDC AI 경영비서 업무 메뉴" },
      { property: "og:description", content: "주식회사 이디씨 경영비서 14개 업무의 사용 현황과 바로가기" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SecretaryPage,
});

const badge: Record<Status, string> = {
  "사용 중": "bg-primary text-primary-foreground",
  "일부 사용": "bg-secondary text-secondary-foreground",
  "준비 중": "border border-border text-muted-foreground",
};

function SecretaryPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-primary">EDC AI Secretary</p>
            <h1 className="mt-1 text-3xl font-bold text-foreground">경영비서 업무 메뉴</h1>
            <p className="mt-1 text-sm text-muted-foreground">지침의 14개 업무를 단계별로 구축합니다. 중요한 결정·외부 실행은 팀장 승인 후 진행합니다.</p>
          </div>
          <div className="flex gap-2"><Link to="/mall-admin" className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground">쇼핑몰 관리</Link><Link to="/orders" className="rounded-md border border-border px-3 py-1.5 text-sm text-foreground hover:bg-accent">주문 관리</Link><Link to="/company" className="rounded-md border border-border px-3 py-1.5 text-sm text-foreground hover:bg-accent">회사 웹사이트</Link><Link to="/admin" className="rounded-md border border-border px-3 py-1.5 text-sm text-foreground hover:bg-accent">드론 부품 찾기로</Link></div>
        </div>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((m) => (
            <li key={m.no} className="rounded-lg border border-border bg-card p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-muted-foreground">{m.no}</span>
                <span className={`rounded-full px-2 py-0.5 text-xs ${badge[m.status]}`}>{m.status}</span>
              </div>
              <h2 className="mt-2 font-semibold text-foreground">{m.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{m.desc}</p>
              {m.no === "4.2" && <Link to="/admin" className="mt-3 inline-block text-sm font-medium text-primary">열기 →</Link>}
              {m.no === "4.6" && <Link to="/innovation" className="mt-3 inline-block text-sm font-medium text-primary">제출서류 체크리스트 열기 →</Link>}
              {m.no === "4.13" && <Link to="/schedule" className="mt-3 inline-block text-sm font-medium text-primary">일정·마감 관리 열기 →</Link>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
