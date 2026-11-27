CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE assigned_role public.app_role;
BEGIN
  PERFORM pg_advisory_xact_lock(741852);
  INSERT INTO public.profiles (user_id, display_name)
  VALUES (NEW.id, left(COALESCE(NULLIF(trim(NEW.raw_user_meta_data ->> 'display_name'), ''), '직원'), 80));
  IF COALESCE(NEW.raw_user_meta_data ->> 'account_type', '') = 'customer' THEN
    RETURN NEW;
  END IF;
  IF EXISTS (SELECT 1 FROM public.user_roles) THEN assigned_role := 'staff'; ELSE assigned_role := 'admin'; END IF;
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, assigned_role);
  RETURN NEW;
END;
$$;