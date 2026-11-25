DROP POLICY "Employees can view profiles" ON public.profiles;
CREATE POLICY "Employees can view profiles" ON public.profiles
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));