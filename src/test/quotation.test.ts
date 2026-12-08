import { describe, expect, it } from "vitest";
import { quotationCsv, quotationTotal } from "@/lib/quotation";

describe("상품별 자동 견적서", () => {
  it("multiplies each listed unit price by quantity and sums without extra charges", () => {
    expect(quotationTotal([{ id: "EDC-S03", name: "1045", price: 1900, quantity: 10 }, { id: "EDC-S05", name: "3090 마운트", price: 19800, quantity: 2 }])).toBe(58600);
  });
  it("rejects invalid and empty quantities", () => {
    for (const quantity of [0, -1, 1.5, NaN]) expect(() => quotationTotal([{ id: "EDC-S03", name: "1045", price: 1900, quantity }])).toThrow();
    expect(() => quotationTotal([])).toThrow();
  });
  it("exports calculated values and neutralizes spreadsheet formulas in recipient input", () => {
    const csv = quotationCsv("=1+1", "2026-11-29", [{ id: "EDC-S03", name: "1045", price: 1900, quantity: 10 }]);
    expect(csv).toContain('"\'=1+1"');
    expect(csv).toContain('"19000"');
    expect(csv).toContain('"주식회사 드론세상 (가상)"');
    expect(csv).toContain('"김하늘 (가상)"');
    expect(csv).not.toContain("주식회사 이디씨");
  });
});