import { describe, expect, it } from "vitest";
import { couponDiscount } from "@/lib/cart";

describe("couponDiscount", () => {
  it("3만원 이상이면 3,000원 할인", () => expect(couponDiscount("edc3000", 30000)).toBe(3000));
  it("3만원 미만이면 할인 없음", () => expect(couponDiscount("EDC3000", 29999)).toBe(0));
  it("틀린 코드는 할인 없음", () => expect(couponDiscount("XXX", 50000)).toBe(0));
});
