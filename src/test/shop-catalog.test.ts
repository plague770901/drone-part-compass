import { describe, expect, it } from "vitest";
import { allProducts, categories, storeProducts } from "@/lib/shop-products";

describe("드론몰 판매 상품 범위", () => {
  it("removes both bag listings and the bags/accessories category", () => {
    expect(allProducts.find((p) => p.id === "EDC-S01")).toBeUndefined();
    expect(allProducts.find((p) => p.id === "EDC-S02")).toBeUndefined();
    expect(categories).not.toContain("가방·용품");
    expect(storeProducts).toHaveLength(13);
    expect(storeProducts.find((p) => p.id === "EDC-S03")?.price).toBe(1900);
  });
});