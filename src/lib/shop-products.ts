import parts from "@/data/parts.json";
import p0414 from "@/assets/propeller_max0414_white.jpg.asset.json";
import p0415 from "@/assets/propeller_max0415_orange.jpg.asset.json";
import p0416 from "@/assets/propeller_max0416_green.jpg.asset.json";
import pBox from "@/assets/propeller_black_box.jpg.asset.json";
import p3011 from "@/assets/propeller_3011_cw_ccw.jpg.asset.json";

import s01 from "@/assets/mall/edc_product_01.jpg.asset.json";
import s02 from "@/assets/mall/edc_product_02.jpg.asset.json";
import s03 from "@/assets/mall/edc_product_03.jpg.asset.json";
import s04 from "@/assets/mall/edc_product_04.jpg.asset.json";
import s05 from "@/assets/mall/edc_product_05.jpg.asset.json";
import s06 from "@/assets/mall/edc_product_06.jpg.asset.json";
import s07 from "@/assets/mall/edc_product_07.jpg.asset.json";
import s08 from "@/assets/mall/edc_product_08.jpg.asset.json";
import s09 from "@/assets/mall/edc_product_09.jpg.asset.json";
import s10 from "@/assets/mall/edc_product_10.jpg.asset.json";
import s11 from "@/assets/mall/edc_product_11.jpg.asset.json";
import s12 from "@/assets/mall/edc_product_12.jpg.asset.json";
import s13 from "@/assets/mall/edc_product_13.jpg.asset.json";
import s14 from "@/assets/mall/edc_product_14.jpg.asset.json";
import s15 from "@/assets/mall/edc_product_15.jpg.asset.json";

const photos: Record<string, string> = { "DP-007-01": p0414.url, "DP-007-02": p0415.url, "DP-007-03": p0416.url, "DP-007-04": pBox.url, "DP-007-05": p3011.url };

export type Product = { id: string; name: string; desc: string; price: number; group: "드론 완제품" | "부품" ; cat: string; photo?: string | undefined; best?: boolean };

export const drones: Product[] = [
  { id: "EDC-X330", name: "EDC X330 교육용 쿼드콥터", desc: "330mm 카본 프레임, 입문·교육용 완성 기체", price: 890000, group: "드론 완제품", cat: "완제품" },
  { id: "EDC-M450", name: "EDC M450 촬영용 드론", desc: "450mm 프레임, 짐벌 카메라 장착 가능", price: 1890000, group: "드론 완제품", cat: "완제품" },
  { id: "EDC-H650", name: "EDC H650 산업용 헥사콥터", desc: "650mm 6축, 방제·점검용 고하중 기체", price: 4900000, group: "드론 완제품", cat: "완제품" },
];

type Part = { id: string; cat: string; name: string; spec: string; price: number; model: string };
export const partProducts: Product[] = (parts as Part[])
  .filter((p) => p.price > 0)
  .map((p) => ({ id: p.id, name: `${p.name} ${p.model}`, desc: p.spec, price: p.price, group: "부품" as const, cat: p.cat, photo: photos[p.id] }));

// 네이버 스마트스토어 이디씨드론몰 판매 상품 (2026-11-27 캡처 기준)
export const storeProducts: Product[] = [
  { id: "EDC-S01", name: "국내발송 대용량 군용 헬스 캠핑 등산 전술 밀리터리 바이크 가방 블랙", desc: "배송비 3,500원", price: 19500, group: "부품", cat: "가방·용품", photo: s01.url, best: true },
  { id: "EDC-S02", name: "국내발송 대용량 군용 헬스 캠핑 등산 전술 밀리터리 바이크 가방 검정색", desc: "배송비 3,500원", price: 25800, group: "부품", cat: "가방·용품", photo: s02.url, best: true },
  { id: "EDC-S03", name: "[국내발송] 1045 CCW/CW 프로펠러", desc: "배송비 4,000원", price: 1900, group: "부품", cat: "프로펠러", photo: s03.url, best: true },
  { id: "EDC-S04", name: "[국내발송] Hobbywing 드론 프로펠러 41135 X11 모터 프로펠러", desc: "배송비 4,000원", price: 93900, group: "부품", cat: "프로펠러", photo: s04.url, best: true },
  { id: "EDC-S05", name: "[국내발송] Hobbywing 드론 프로펠러 3090 마운트", desc: "배송비 4,000원", price: 19800, group: "부품", cat: "모터·마운트", photo: s05.url, best: true },
  { id: "EDC-S06", name: "[국내발송] Hobbywing 드론 프로펠러 3090 하비윙 X8 접이식 (CW/CCW)", desc: "배송비 4,000원", price: 43500, group: "부품", cat: "프로펠러", photo: s06.url, best: true },
  { id: "EDC-S07", name: "[국내발송] Hobbywing 드론 프로펠러 3011 하비윙 X8 접이식 (CW/CCW)", desc: "배송비 4,000원", price: 43500, group: "부품", cat: "프로펠러", photo: s07.url, best: true },
  { id: "EDC-S08", name: "[국내발송] 농업용 드론 프로펠러 2388 하비윙 X6 접이식 (CW/CCW) 방제드론", desc: "배송비 4,000원", price: 43500, group: "부품", cat: "프로펠러", photo: s08.url, best: true },
  { id: "EDC-S09", name: "[국내발송] VD32 LED 카메라", desc: "배송비 3,500원", price: 98500, group: "부품", cat: "카메라", photo: s09.url, best: true },
  { id: "EDC-S10", name: "[국내발송] AMASS XT60 암 수 단자 커넥터 플러그", desc: "배송비 3,500원", price: 380, group: "부품", cat: "커넥터·소모품", photo: s10.url, best: true },
  { id: "EDC-S11", name: "[국내발송] 일신빠데 1+1", desc: "배송비 5,000원", price: 5000, group: "부품", cat: "커넥터·소모품", photo: s11.url, best: true },
  { id: "EDC-S12", name: "[국내발송] DJI A3 FC 농업용 드론 FC", desc: "무료배송", price: 1050000, group: "부품", cat: "FC·비행제어", photo: s12.url, best: true },
  { id: "EDC-S13", name: "[국내발송] DJI NAZA M LITE GPS Combo FC 드론 FC 자작 드론 초급", desc: "무료배송", price: 425000, group: "부품", cat: "FC·비행제어", photo: s13.url, best: true },
  { id: "EDC-S14", name: "[국내발송] DJI A3 FC 농업용 드론 FC", desc: "무료배송", price: 1150000, group: "부품", cat: "FC·비행제어", photo: s14.url, best: true },
  { id: "EDC-S15", name: "[국내발송] EFT 410P 농업용 방제드론 10L 프레임키트", desc: "무료배송", price: 1150000, group: "부품", cat: "프레임", photo: s15.url, best: true },
];

export const allProducts: Product[] = [...storeProducts, ...partProducts];
export const categories = Array.from(new Set(allProducts.map((p) => p.cat)));
export const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
export const cartTotal = (cart: Record<string, number>) =>
  Object.entries(cart).reduce((s, [id, q]) => s + (allProducts.find((p) => p.id === id)?.price ?? 0) * q, 0);

// 관리자 상품 설정(판매가·숨김·품절)을 정적 상품 데이터 위에 덮어씁니다.
export type ProductSetting = { product_id: string; price: number | null; hidden: boolean; sold_out: boolean };
const basePrice = new Map(allProducts.map((p) => [p.id, p.price]));
export const productFlags = new Map<string, { hidden: boolean; soldOut: boolean }>();
export const getBasePrice = (id: string) => basePrice.get(id) ?? 0;
export function applySettings(rows: ProductSetting[]) {
  productFlags.clear();
  for (const p of allProducts) p.price = basePrice.get(p.id) ?? p.price;
  for (const r of rows) {
    const p = allProducts.find((x) => x.id === r.product_id);
    if (!p) continue;
    if (r.price != null) p.price = r.price;
    productFlags.set(r.product_id, { hidden: r.hidden, soldOut: r.sold_out });
  }
}
export const isHidden = (id: string) => productFlags.get(id)?.hidden ?? false;
export const isSoldOut = (id: string) => productFlags.get(id)?.soldOut ?? false;
