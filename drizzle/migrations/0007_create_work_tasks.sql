CREATE TABLE public.work_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  category text NOT NULL DEFAULT '기타',
  assignee text,
  priority text NOT NULL DEFAULT '보통' CHECK (priority IN ('긴급','높음','보통','낮음')),
  start_date date,
  due_date date NOT NULL,
  status text NOT NULL DEFAULT '대기' CHECK (status IN ('대기','진행','완료','지연','보류')),
  next_action text,
  note text,
  created_by uuid NOT NULL DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.work_tasks TO authenticated;
GRANT ALL ON public.work_tasks TO service_role;
ALTER TABLE public.work_tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Employees view tasks" ON public.work_tasks FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = auth.uid()));
CREATE POLICY "Employees add tasks" ON public.work_tasks FOR INSERT TO authenticated WITH CHECK (created_by = auth.uid() AND EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = auth.uid()));
CREATE POLICY "Employees edit tasks" ON public.work_tasks FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = auth.uid())) WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = auth.uid()));
CREATE POLICY "Owner or admin delete tasks" ON public.work_tasks FOR DELETE TO authenticated USING (created_by = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE INDEX work_tasks_due_idx ON public.work_tasks (due_date);