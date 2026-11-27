import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { won } from "@/lib/shop-products";

type Order = { id: string; customer_name: string; phone: string; email: string | null; address: string | null; memo: string | null; items: unknown; total: number; status: string; created_at: string };
const STATUSES = ["접수", "확인", "발송", "완료", "취소"];

export const Route = createFileRoute("/_authenticated/orders")({
  beforeLoad: async ({ context }) => {
    const { data } = await supabase.rpc("has_role", { _user_id: (context as { user: { id: string } }).user.id, _role: "admin" });
    if (!data) throw redirect({ to: "/admin" });
  },
  head: () => ({
    meta: [
      { title: "쇼핑몰 주문 관리 | EDC 관리자" },
      { name: "description", content: "자사몰 주문 접수 내역과 처리 상태를 관리합니다." },
      { property: "og:title", content: "쇼핑몰 주문 관리 | EDC 관리자" },
      { property: "og:description", content: "자사몰 주문 접수 내역과 처리 상태를 관리합니다." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: OrdersPage,
});

function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const load = async () => {
    const { data, error } = await supabase.from("shop_orders").select("*").order("created_at", { ascending: false });
    if (error) toast.error("주문을 불러오지 못했습니다."); else setOrders(data as Order[]);
  };
  useEffect(() => { void load(); }, []);
  const setStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("shop_orders").update({ status }).eq("id", id);
    if (error) toast.error("상태를 바꾸지 못했습니다."); else void load();
  };
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">쇼핑몰 주문 관리</h1>
        <Link to="/secretary" className="rounded-md border border-border px-3 py-1.5 text-sm">경영비서 메뉴로</Link>
      </div>
      {orders.length === 0 && <p className="mt-6 text-sm text-muted-foreground">접수된 주문이 없습니다.</p>}
      <ul className="mt-4 space-y-3">
        {orders.map((o) => (
          <li key={o.id} className="rounded-lg border border-border bg-card p-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <b>{o.customer_name} · {o.phone}</b>
              <select value={o.status} onChange={(e) => setStatus(o.id, e.target.value)} className="rounded border border-input bg-background px-2 py-1">
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <p className="text-muted-foreground">{new Date(o.created_at).toLocaleString("ko-KR")} · {o.email ?? ""} {o.address ?? ""}</p>
            <ul className="mt-2">{(o.items as { name: string; qty: number }[]).map((i, k) => <li key={k}>{i.name} × {i.qty}</li>)}</ul>
            {o.memo && <p className="mt-1">요청: {o.memo}</p>}
            <p className="mt-2 font-bold">{won(o.total)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
