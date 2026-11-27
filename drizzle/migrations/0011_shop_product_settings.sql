CREATE TABLE public.shop_product_settings (
  product_id text PRIMARY KEY,
  price integer CHECK (price IS NULL OR price >= 0),
  hidden boolean NOT NULL DEFAULT false,
  sold_out boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.shop_product_settings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.shop_product_settings TO authenticated;
GRANT ALL ON public.shop_product_settings TO service_role;
ALTER TABLE public.shop_product_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view product settings" ON public.shop_product_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins insert product settings" ON public.shop_product_settings FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update product settings" ON public.shop_product_settings FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete product settings" ON public.shop_product_settings FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));