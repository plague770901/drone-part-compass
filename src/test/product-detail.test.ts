import { describe, expect, it } from "vitest";
import { allProducts, storeProducts } from "@/lib/shop-products";
import { getProductDetail, productStructuredData } from "@/lib/product-detail";

describe("Product detail source integrity", () => {
  it.each([
    ["EDC-S05", "12943124940", "hobbywing_3090_M"],
    ["EDC-S06", "12943080012", "3090 X8"],
    ["EDC-S09", "12942918341", "VD32 LED 카메라"],
    ["EDC-S11", "12942716768", "일신빠데 1+1"],
    ["EDC-S12", "12942689901", "DJI_A3_FC"],
    ["EDC-S13", "12942624051", "DJI_NAZA_M_FC"],
  ])("keeps %s attached to its own source %s and specification %s", (id, sourceId, specification) => {
    const d = getProductDetail(id);
    expect(d.source.url).toBe(`https://smartstore.naver.com/edc3307/products/${sourceId}`);
    expect([d.headline, ...d.specs.map((pair) => pair[1])]).toContain(specification);
    expect(d.gallery).toHaveLength(1);
    expect(d.showPropellerReference).toBe(false);
  });
  it("does not transfer the A3 attachment to the unconfirmed second A3 listing", () => {
    expect(getProductDetail("EDC-S14").gallery).toHaveLength(0);
    expect(getProductDetail("EDC-S14").source.url).not.toContain("12942689901");
  });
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
