import { describe, expect, it } from "vitest";
import { allProducts, storeProducts } from "@/lib/shop-products";
import { getProductDetail, productStructuredData } from "@/lib/product-detail";

describe("Product detail source integrity", () => {
  it("maps 1045 to its supplied smartstore product and 254mm diameter", () => {
    const d = getProductDetail("EDC-S03");
    expect(d.source.url).toBe("https://smartstore.naver.com/edc3307/products/12943189093");
    expect(d.specs.find(([key]) => key === "지름")?.[1]).toBe("10인치 (25.4cm / 254mm)");
  });
  it("maps 41135 to HOBBYWING and its own supplied source", () => {
    const d = getProductDetail("EDC-S04");
    expect(d.brand).toBe("HOBBYWING");
    expect(d.source.url).toBe("https://smartstore.naver.com/edc3307/products/12943164806");
    expect(d.showPropellerReference).toBe(false);
  });
  it("does not confirm the conflicting 1045 brand", () => {
    expect(getProductDetail("EDC-S03").brand).toBeUndefined();
  });
  it("distinguishes all catalog products from the 245 priced demo parts", () => {
    for (const p of storeProducts) expect(getProductDetail(p.id).temporary).toBe(false);
    const demo = allProducts.filter((p) => p.id.startsWith("DP-"));
    expect(demo).toHaveLength(245);
    for (const p of demo) expect(getProductDetail(p.id).temporary).toBe(true);
  });
  it("does not offer real payment or invent ratings in structured data", () => {
    const p = storeProducts.find((item) => item.id === "EDC-S04");
    if (!p) throw new Error("Expected EDC-S04");
    const data = productStructuredData(p, getProductDetail(p.id));
    const product = data["@graph"][0];
    expect(product).toBeDefined();
    expect(product).not.toHaveProperty("offers");
    expect(product).not.toHaveProperty("aggregateRating");
    expect(product).toHaveProperty("sku", "EDC-S04");
  });
});
