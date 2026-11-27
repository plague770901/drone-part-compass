import { useEffect, useState } from "react";
import { allProducts, type Product } from "@/lib/shop-products";

export type Cart = Record<string, number>;
const KEY = "edc-cart";
export const COUPON_CODE = "EDC3000";
export const COUPON_DISCOUNT = 3000;
export const COUPON_MIN = 30000;

export function readCart(): Cart {
  if (typeof window === "undefined") return {};
  try { return JSON.parse(localStorage.getItem(KEY) ?? "{}"); } catch { return {}; }
}
export function writeCart(c: Cart) {
  localStorage.setItem(KEY, JSON.stringify(c));
  window.dispatchEvent(new Event("edc-cart"));
}
export function addToCart(id: string, d = 1) {
  const c = readCart();
  const n = Math.max(0, (c[id] ?? 0) + d);
  if (n) c[id] = n; else delete c[id];
  writeCart(c);
}
export function cartItems(c: Cart): { p: Product; qty: number }[] {
  return Object.entries(c).flatMap(([id, qty]) => { const p = allProducts.find((x) => x.id === id); return p ? [{ p, qty }] : []; });
}
/** 쿠폰 할인액: 코드가 맞고 상품 합계가 기준 이상일 때만 할인 */
export function couponDiscount(code: string, subtotal: number) {
  return code.trim().toUpperCase() === COUPON_CODE && subtotal >= COUPON_MIN ? COUPON_DISCOUNT : 0;
}

export function useCart() {
  const [cart, setCart] = useState<Cart>({});
  useEffect(() => {
    const sync = () => setCart(readCart());
    sync();
    window.addEventListener("edc-cart", sync); window.addEventListener("storage", sync);
    return () => { window.removeEventListener("edc-cart", sync); window.removeEventListener("storage", sync); };
  }, []);
  return cart;
}
