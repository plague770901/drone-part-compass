CREATE TABLE public.inventory_weekly_summaries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  period_start timestamptz NOT NULL,
  period_end timestamptz NOT NULL,
  change_count integer NOT NULL,
  summary text NOT NULL,
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.inventory_weekly_summaries TO authenticated;
GRANT ALL ON public.inventory_weekly_summaries TO service_role;
ALTER TABLE public.inventory_weekly_summaries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins view weekly summaries" ON public.inventory_weekly_summaries FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins create weekly summaries" ON public.inventory_weekly_summaries FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin') AND created_by = auth.uid());