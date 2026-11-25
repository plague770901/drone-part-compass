ALTER TABLE public.inventory_weekly_summaries ALTER COLUMN created_by DROP NOT NULL;
ALTER TABLE public.inventory_weekly_summaries ADD COLUMN is_automatic boolean NOT NULL DEFAULT false;