import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { FileText, Plus, Trash2, Download, Printer, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { SiteShell, STORE_URL } from "@/components/site/SiteShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { applySettings, isHidden, isSoldOut, storeProducts, won } from "@/lib/shop-products";
import { quotationCsv, quotationTotal, type QuoteLine } from "@/lib/quotation";
import { REPRESENTATIVE_NAME, SELLER_NAME, SHOP_NAME_EN } from "@/lib/site-info";

export const Route = createFileRoute("/quotation")({
  head: () => ({ meta: [
    { title: "견적서 요청 · 드론 부품 자동 견적 | 드론세상" },
    { name: "description", content: "학교·학원·기관의 드론 부품 구매를 위한 견적서 초안. 상품과 수량을 선택해 상품 합계를 계산하고 견적서를 내려받으세요." },
    { property: "og:title", content: "드론 부품 견적서 요청 | 드론세상" },
    { property: "og:description", content: "상품별 수량과 표시 판매가로 만드는 단체구입 견적서 초안." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ], links: [{ rel: "canonical", href: "https://drone-part-compass.lovable.app/quotation" }] }),
  component: QuotationPage,
});

function QuotationPage() {
  const [institution, setInstitution] = useState("");
  const [selected, setSelected] = useState("");
  const [items, setItems] = useState<Record<string, string>>({});
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [document, setDocument] = useState<{ institution: string; date: string; lines: QuoteLine[]; total: number } | null>(null);
  useEffect(() => {
    let active = true;
    void supabase.from("shop_product_settings").select("product_id, price, hidden, sold_out").then(({ data, error }) => {
      if (!active) return;
      if (error) { setFailed(true); return; }
      applySettings(data ?? []); setReady(true);
    });
    return () => { active = false; };
  }, []);
  const available = storeProducts.filter((p) => !isHidden(p.id) && !isSoldOut(p.id));
  const generate = () => {
    try {
      if (!institution.trim()) { toast.error("견적서를 받는 기관명 또는 이름을 입력해 주세요."); return; }
      const lines = Object.entries(items).map(([id, quantity]) => {
        const product = available.find((p) => p.id === id);
        if (!product) throw new Error("현재 견적할 수 없는 상품이 있습니다. 상품 목록을 확인해 주세요.");
        return { id, name: product.name, price: product.price, quantity: Number(quantity) };
      });
      const total = quotationTotal(lines);
      const date = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" }).format(new Date());
      setDocument({ institution: institution.trim(), date, lines, total });
      toast.success("견적서 초안을 생성했습니다.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "견적서를 생성하지 못했습니다."); }
  };
  const download = () => {
    if (!document) return;
    const url = URL.createObjectURL(new Blob([quotationCsv(document.institution, document.date, document.lines)], { type: "text/csv;charset=utf-8" }));
    const link = window.document.createElement("a"); link.href = url; link.download = `드론세상_견적서초안_${document.date}.csv`; link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return <SiteShell><main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
    <div className="quote-editor border-b-2 border-foreground pb-6"><p className="text-xs font-bold text-mall">{SHOP_NAME_EN} · QUOTATION</p><h1 className="mt-3 text-3xl font-black">견적서 요청</h1><p className="mt-3 text-sm leading-relaxed text-muted-foreground">학교·학원·기관에서 필요한 드론 부품을 준비하세요.</p></div>
    <section className="quote-editor py-8" aria-label="견적 상품 선택">
      <label className="block text-sm font-bold">수신 기관명 / 이름<Input className="mt-2 max-w-lg" value={institution} onChange={(e) => { setInstitution(e.target.value); setDocument(null); }} placeholder="학교·학원·기관명 또는 이름" /></label>
      <div className="mt-6 flex flex-wrap items-end gap-3"><label className="min-w-0 flex-1 text-sm font-bold">견적 상품<select aria-label="견적 상품" className="mt-2 block h-11 w-full min-w-0 rounded-md border border-input bg-background px-2 text-sm font-normal" value={selected} onChange={(e) => setSelected(e.target.value)} disabled={!ready}><option value="">{failed ? "상품 가격을 불러오지 못했습니다" : ready ? "상품 선택" : "상품 가격 확인 중…"}</option>{available.map((p) => <option key={p.id} value={p.id}>{p.name} · {won(p.price)}</option>)}</select></label><Button className="h-11 bg-mall text-mall-foreground hover:bg-mall/90" disabled={!ready || !selected} onClick={() => { setItems((prev) => ({ ...prev, [selected]: String(Number(prev[selected] ?? 0) + 1) })); setDocument(null); }}><Plus />추가</Button></div>
      {failed && <p role="alert" className="mt-3 text-sm text-destructive">상품 가격을 확인하지 못했습니다. 새로고침 후 다시 시도해 주세요.</p>}
      <div className="mt-5 divide-y divide-border border-y border-border">{Object.entries(items).map(([id, quantity]) => {
        const product = storeProducts.find((p) => p.id === id);
        return <div key={id} className="flex flex-wrap items-center gap-3 py-4"><div className="min-w-0 flex-1"><p className="text-xs text-muted-foreground">{id}</p><p className="break-words text-sm font-semibold">{product?.name}</p><p className="mt-1 text-xs text-muted-foreground">표시 단가 {won(product?.price ?? 0)}</p></div><Input aria-label={`${id} 수량`} type="number" min={1} step={1} className="w-20" value={quantity} onChange={(e) => { setItems((prev) => ({ ...prev, [id]: e.target.value })); setDocument(null); }} /><Button variant="ghost" size="icon" aria-label={`${id} 삭제`} onClick={() => { setItems((prev) => { const next = { ...prev }; delete next[id]; return next; }); setDocument(null); }}><Trash2 /></Button></div>;
      })}{Object.keys(items).length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">선택한 상품이 없습니다.</p>}</div>
      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">표시 판매가 기준의 초안이며, 배송비·부가세 포함 여부·단체 할인·재고·납기·견적 유효기간은 담당자 확인이 필요합니다. 자동 접수·저장·발송되지 않습니다.</p>
      <Button className="mt-5 h-11 bg-mall text-mall-foreground hover:bg-mall/90" disabled={!ready || Object.keys(items).length === 0} onClick={generate}><FileText />견적서 생성</Button>
    </section>
    {document && <section className="quote-document border-t-2 border-mall py-8" aria-label="생성된 견적서" aria-live="polite"><div className="flex flex-wrap justify-between gap-4"><div><p className="text-xs font-bold text-mall">담당자 확인 전 · 초안</p><h2 className="mt-2 text-3xl font-black">견적서</h2></div><div className="text-sm leading-7"><p>작성일: {document.date}</p><p>수신: {document.institution}</p><p>공급자: {SELLER_NAME} (가상) · 대표자 {REPRESENTATIVE_NAME} (가상)</p></div></div>
      <div className="mt-6 overflow-x-auto"><table className="w-full min-w-[480px] text-left text-sm"><thead className="border-y border-border bg-muted"><tr><th className="p-3">상품명</th><th className="p-3 text-right">수량</th><th className="p-3 text-right">단가</th><th className="p-3 text-right">금액</th></tr></thead><tbody>{document.lines.map((line) => <tr key={line.id} className="border-b border-border"><td className="p-3"><span className="block text-xs text-muted-foreground">{line.id}</span>{line.name}</td><td className="p-3 text-right">{line.quantity}</td><td className="whitespace-nowrap p-3 text-right">{won(line.price)}</td><td className="whitespace-nowrap p-3 text-right">{won(line.price * line.quantity)}</td></tr>)}</tbody></table></div>
      <p className="mt-5 text-right text-xl font-bold">상품 합계 <span className="text-mall">{won(document.total)}</span></p><p className="mt-4 text-xs leading-relaxed text-muted-foreground">배송비·부가세 포함 여부·할인·재고·납기·유효기간은 담당자 확인이 필요합니다. 확정 견적 및 주문이 아닙니다.</p>
      <div className="quote-actions mt-6 flex flex-wrap gap-3"><Button variant="outline" onClick={download}><Download />엑셀용 CSV 다운로드</Button><Button variant="outline" onClick={() => window.print()}><Printer />인쇄 / PDF 저장</Button><Button asChild className="bg-mall text-mall-foreground hover:bg-mall/90"><a href={STORE_URL} target="_blank" rel="noreferrer">스마트스토어(가상 링크)<ExternalLink /></a></Button></div>
    </section>}
  </main></SiteShell>;
}