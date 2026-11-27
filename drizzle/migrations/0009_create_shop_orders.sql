CREATE TABLE public.shop_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL CHECK (char_length(customer_name) BETWEEN 1 AND 80),
  phone text NOT NULL CHECK (char_length(phone) BETWEEN 5 AND 30),
  email text CHECK (email IS NULL OR char_length(email) <= 120),
  address text CHECK (address IS NULL OR char_length(address) <= 300),
  memo text CHECK (memo IS NULL OR char_length(memo) <= 1000),
  items jsonb NOT NULL,
  total integer NOT NULL CHECK (total >= 0),
  status text NOT NULL DEFAULT '접수' CHECK (status IN ('접수','확인','발송','완료','취소')),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.shop_orders TO anon, authenticated;
GRANT SELECT, UPDATE ON public.shop_orders TO authenticated;
GRANT ALL ON public.shop_orders TO service_role;
ALTER TABLE public.shop_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can place an order" ON public.shop_orders FOR INSERT TO anon, authenticated WITH CHECK (status = '접수' AND jsonb_typeof(items) = 'array');
CREATE POLICY "Admins view orders" ON public.shop_orders FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update orders" ON public.shop_orders FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));