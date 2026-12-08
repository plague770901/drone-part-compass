import { REPRESENTATIVE_NAME, SELLER_NAME, SHOP_NAME } from "@/lib/site-info";

export type QuoteLine = { id: string; name: string; price: number; quantity: number };
export function quotationTotal(lines: QuoteLine[]) {
  if (lines.length === 0) throw new Error("상품을 한 개 이상 추가해 주세요.");
  for (const line of lines) {
    if (!Number.isSafeInteger(line.quantity) || line.quantity < 1 || !Number.isSafeInteger(line.price) || line.price < 0) {
      throw new Error("수량은 1 이상의 정수로 입력해 주세요.");
    }
  }
  const total = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  if (!Number.isSafeInteger(total)) throw new Error("계산 가능한 금액 범위를 초과했습니다.");
  return total;
}
export function quotationCsv(institution: string, date: string, lines: QuoteLine[]) {
  const cell = (value: string | number) => {
    const text = String(value);
    const safe = /^[\s]*[=+@-]/.test(text) ? `'${text}` : text;
    return `"${safe.replaceAll('"', '""')}"`;
  };
  return "\uFEFF" + [
    [`${SHOP_NAME} 견적서 초안`, "담당자 확인 전 · 자동 접수되지 않음 · 가상 회사 정보"],
    ["수신", institution], ["작성일", date], ["공급자", `${SELLER_NAME} (가상)`], ["대표자", `${REPRESENTATIVE_NAME} (가상)`],
    ["상품번호", "상품명", "수량", "표시 단가(원)", "상품 금액(원)"],
    ...lines.map((line) => [line.id, line.name, line.quantity, line.price, line.price * line.quantity]),
    ["상품 합계(원)", quotationTotal(lines)],
    ["확인사항", "배송비·부가세 포함 여부·할인·재고·납기·유효기간은 담당자 확인 필요. 확정 견적 및 주문이 아닙니다."],
  ].map((row) => row.map(cell).join(",")).join("\r\n");
}