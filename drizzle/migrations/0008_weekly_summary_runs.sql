CREATE TABLE public.weekly_summary_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ran_at timestamptz NOT NULL DEFAULT now(),
  result text NOT NULL CHECK (result IN ('성공','건너뜀','실패')),
  change_count integer,
  message text
);
GRANT SELECT ON public.weekly_summary_runs TO authenticated;
GRANT ALL ON public.weekly_summary_runs TO service_role;
ALTER TABLE public.weekly_summary_runs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins view summary runs" ON public.weekly_summary_runs FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));