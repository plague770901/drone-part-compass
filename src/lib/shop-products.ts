import parts from "@/data/parts.json";

export type Product = { id: string; name: string; desc: string; price: number; group: "드론 완제품" | "부품" ; cat: string };

export const drones: Product[] = [
  { id: "EDC-X330", name: "EDC X330 교육용 쿼드콥터", desc: "330mm 카본 프레임, 입문·교육용 완성 기체", price: 890000, group: "드론 완제품", cat: "완제품" },
  { id: "EDC-M450", name: "EDC M450 촬영용 드론", desc: "450mm 프레임, 짐벌 카메라 장착 가능", price: 1890000, group: "드론 완제품", cat: "완제품" },
  { id: "EDC-H650", name: "EDC H650 산업용 헥사콥터", desc: "650mm 6축, 방제·점검용 고하중 기체", price: 4900000, group: "드론 완제품", cat: "완제품" },
];

type Part = { id: string; cat: string; name: string; spec: string; price: number; model: string };
export const partProducts: Product[] = (parts as Part[])
  .filter((p) => p.price > 0)
  .map((p) => ({ id: p.id, name: `${p.name} ${p.model}`, desc: p.spec, price: p.price, group: "부품", cat: p.cat }));

export const allProducts = [...drones, ...partProducts];
export const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
export const cartTotal = (cart: Record<string, number>) =>
  Object.entries(cart).reduce((s, [id, q]) => s + (allProducts.find((p) => p.id === id)?.price ?? 0) * q, 0);
