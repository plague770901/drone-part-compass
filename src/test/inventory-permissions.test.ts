import { describe, expect, it } from "vitest";
import { canEditInventory, canManageMembers, isValidStockQuantity } from "@/lib/permissions";

describe("공동 재고 권한과 수량 규칙", () => {
  it("관리자와 일반 사용자 모두 재고와 사진을 수정할 수 있다", () => {
    expect(canEditInventory("admin")).toBe(true);
    expect(canEditInventory("staff")).toBe(true);
  });

  it("직원 권한은 관리자만 변경할 수 있다", () => {
    expect(canManageMembers("admin")).toBe(true);
    expect(canManageMembers("staff")).toBe(false);
  });

  it("재고는 0 이상 1,000,000 이하의 정수만 허용한다", () => {
    expect(isValidStockQuantity(0)).toBe(true);
    expect(isValidStockQuantity(1_000_000)).toBe(true);
    expect(isValidStockQuantity(-1)).toBe(false);
    expect(isValidStockQuantity(1_000_001)).toBe(false);
    expect(isValidStockQuantity(1.5)).toBe(false);
  });
});
