import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { won, type Product } from "@/lib/shop-products";
import { couponDiscount } from "@/lib/cart";
import { SELLER_NAME } from "@/lib/site-info";

type Item = { p: Product; qty: number };

export function Checkout({ items, open, onClose, onPaid }: { items: Item[]; open: boolean; onClose: () => void; onPaid: () => void }) {
  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "", memo: "" });
  const [method, setMethod] = useState<"카드" | "계좌이체" | "간편결제">("카드");
  const [card, setCard] = useState("");
  const [coupon, setCoupon] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<{ code: string; total: number; method: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    supabase.auth.getUser().then(({ data }) => {
      const u = data.user;
      if (u) setForm((f) => ({ ...f, email: f.email || u.email || "", name: f.name || (u.user_metadata?.["display_name"] as string) || "" }));
    });
  }, [open]);

  const subtotal = items.reduce((s, { p, qty }) => s + p.price * qty, 0);
  const discount = couponDiscount(coupon, subtotal);
  const total = subtotal - discount;

  const pay = async () => {
    if (!form.name.trim() || form.phone.trim().length < 5) { toast.error("이름과 연락처를 입력해 주세요."); return; }
    if (method === "카드" && card.replace(/\D/g, "").length < 12) { toast.error("카드 번호를 입력해 주세요. (가상 결제: 아무 숫자나 가능)"); return; }
    setSending(true);
    await new Promise((r) => setTimeout(r, 1200));
    const code = `TEST-${Date.now().toString().slice(-8)}`;
    const note = [`[가상결제 완료] ${method} · 승인번호 ${code}`, discount ? `쿠폰 ${coupon.toUpperCase()} -${won(discount)}` : "", form.memo].filter(Boolean).join(" / ");
    const { error } = await supabase.from("shop_orders").insert({
      customer_name: form.name.trim(), phone: form.phone.trim(), email: form.email || null, address: form.address || null, memo: note,
      items: items.map(({ p, qty }) => ({ id: p.id, name: p.name, price: p.price, qty })), total,
    });
    setSending(false);
    if (error) { toast.error("주문을 접수하지 못했습니다. 다시 시도해 주세요."); return; }
    setDone({ code, total, method }); setCard(""); setCoupon("");
    onPaid();
  };

  if (done) return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
      <div className="w-full max-w-sm rounded-lg bg-card p-5 text-center">
        <h2 className="text-lg font-semibold">결제가 완료되었습니다</h2>
        <p className="mt-2 text-sm text-muted-foreground">{done.method} · {won(done.total)}</p>
        <p className="mt-1 text-sm">승인번호 {done.code}</p>
        <p className="mt-2 text-xs text-muted-foreground">가상 결제이며 실제 금액은 청구되지 않았습니다.</p>
        <button onClick={() => { setDone(null); onClose(); }} className="mt-4 w-full rounded-md bg-mall py-2 text-sm text-mall-foreground">확인</button>
      </div>
    </div>
  );
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/50 p-4" onClick={() => !sending && onClose()}>
      <div className="w-full max-w-md rounded-lg bg-card p-5" onClick={(e) => e.stopPropagation()}>
        <p className="rounded bg-mall/10 px-2 py-1 text-xs text-mall">가상 결제 화면 · 실제 결제되지 않습니다</p>
        <ul className="mt-3 max-h-32 space-y-1 overflow-y-auto text-sm">
          {items.map(({ p, qty }) => <li key={p.id} className="flex justify-between gap-2"><span className="truncate">{p.name} × {qty}</span><span className="shrink-0">{won(p.price * qty)}</span></li>)}
        </ul>
        <div className="mt-3 space-y-2">
          {([["name", "이름 *"], ["phone", "연락처 *"], ["email", "이메일"], ["address", "배송 주소"], ["memo", "요청사항"]] as const).map(([k, l]) => (
            <input key={k} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} placeholder={l} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
          ))}
          <input value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="쿠폰 코드" className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {(["카드", "계좌이체", "간편결제"] as const).map((m) => (
            <button key={m} onClick={() => setMethod(m)} className={`rounded-md py-2 text-sm ${method === m ? "bg-mall text-mall-foreground" : "border border-border"}`}>{m}</button>
          ))}
        </div>
        {method === "카드" && <input value={card} onChange={(e) => setCard(e.target.value)} placeholder="카드 번호 (예: 1234 5678 9012 3456)" className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />}
        {method === "계좌이체" && <p className="mt-2 text-sm text-muted-foreground">가상 계좌: 드론세상은행 000-0000-0000 (예금주 {SELLER_NAME} · 가상 정보)</p>}
        {method === "간편결제" && <p className="mt-2 text-sm text-muted-foreground">간편결제 앱 승인을 가상으로 진행합니다.</p>}
        <div className="mt-3 space-y-1 border-t border-border pt-3 text-sm">
          <p className="flex justify-between"><span>상품 합계</span><span>{won(subtotal)}</span></p>
          {discount > 0 && <p className="flex justify-between text-mall"><span>쿠폰 할인</span><span>-{won(discount)}</span></p>}
          <p className="flex justify-between font-bold"><span>결제 금액</span><span>{won(total)}</span></p>
        </div>
        <div className="mt-4 flex gap-2">
          <button disabled={sending} onClick={onClose} className="flex-1 rounded-md border border-border py-2 text-sm">취소</button>
          <button disabled={sending} onClick={pay} className="flex-1 rounded-md bg-mall py-2 text-sm font-bold text-mall-foreground disabled:opacity-50">{sending ? "결제 중…" : `${won(total)} 결제`}</button>
        </div>
      </div>
    </div>
  );
}
