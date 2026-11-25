CREATE TYPE public.app_role AS ENUM ('admin', 'staff');

CREATE TABLE public.profiles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL DEFAULT '직원',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Employees can view profiles" ON public.profiles
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Employees can update their own profile" ON public.profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id AND char_length(display_name) BETWEEN 1 AND 80);

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id)
);
GRANT SELECT, UPDATE ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE SQL STABLE SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  );
$$;
GRANT EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) TO authenticated;

CREATE POLICY "Employees can view their role and admins can view all" ON public.user_roles
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can change employee roles" ON public.user_roles
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE assigned_role public.app_role;
BEGIN
  PERFORM pg_advisory_xact_lock(741852);
  IF EXISTS (SELECT 1 FROM public.user_roles) THEN
    assigned_role := 'staff';
  ELSE
    assigned_role := 'admin';
  END IF;
  INSERT INTO public.profiles (user_id, display_name)
  VALUES (
    NEW.id,
    left(COALESCE(NULLIF(trim(NEW.raw_user_meta_data ->> 'display_name'), ''), '직원'), 80)
  );
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, assigned_role);
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.protect_last_admin()
RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF OLD.role = 'admin' AND (TG_OP = 'DELETE' OR NEW.role <> 'admin') THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE role = 'admin' AND user_id <> OLD.user_id
    ) THEN
      RAISE EXCEPTION '최소 한 명의 관리자가 필요합니다.';
    END IF;
  END IF;
  RETURN CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
END;
$$;
CREATE TRIGGER protect_last_admin_trigger
  BEFORE UPDATE OR DELETE ON public.user_roles
  FOR EACH ROW EXECUTE FUNCTION public.protect_last_admin();

CREATE TABLE public.part_inventory (
  part_id TEXT PRIMARY KEY,
  quantity INTEGER NOT NULL CHECK (quantity >= 0),
  updated_by UUID,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.part_inventory TO authenticated;
GRANT ALL ON public.part_inventory TO service_role;
ALTER TABLE public.part_inventory ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Employees can view shared stock" ON public.part_inventory
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid()));
CREATE POLICY "Employees can add shared stock" ON public.part_inventory
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid()));
CREATE POLICY "Employees can edit shared stock" ON public.part_inventory
  FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid()));

CREATE TABLE public.part_photos (
  part_id TEXT PRIMARY KEY,
  storage_path TEXT,
  is_removed BOOLEAN NOT NULL DEFAULT false,
  updated_by UUID,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.part_photos TO authenticated;
GRANT ALL ON public.part_photos TO service_role;
ALTER TABLE public.part_photos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Employees can view shared photo records" ON public.part_photos
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid()));
CREATE POLICY "Employees can add shared photo records" ON public.part_photos
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid()));
CREATE POLICY "Employees can edit shared photo records" ON public.part_photos
  FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid()));

CREATE TABLE public.inventory_history (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  part_id TEXT NOT NULL,
  previous_quantity INTEGER,
  quantity INTEGER NOT NULL CHECK (quantity >= 0),
  changed_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.inventory_history TO authenticated;
GRANT ALL ON public.inventory_history TO service_role;
ALTER TABLE public.inventory_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Employees can view stock history" ON public.inventory_history
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid()));

CREATE OR REPLACE FUNCTION public.record_stock_change(
  _part_id TEXT,
  _quantity INTEGER
)
RETURNS TABLE (part_id TEXT, quantity INTEGER, updated_at TIMESTAMPTZ)
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE previous INTEGER;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid()) THEN
    RAISE EXCEPTION '재고 수정 권한이 없습니다.';
  END IF;
  IF _part_id !~ '^DP-[0-9]{3}-[0-9]{2}$' THEN
    RAISE EXCEPTION '올바른 부품 번호가 아닙니다.';
  END IF;
  IF _quantity < 0 OR _quantity > 1000000 THEN
    RAISE EXCEPTION '재고 수량은 0부터 1000000까지 입력할 수 있습니다.';
  END IF;

  SELECT i.quantity INTO previous FROM public.part_inventory AS i WHERE i.part_id = _part_id;
  INSERT INTO public.part_inventory AS i (part_id, quantity, updated_by, updated_at)
  VALUES (_part_id, _quantity, auth.uid(), now())
  ON CONFLICT (part_id) DO UPDATE
    SET quantity = EXCLUDED.quantity, updated_by = EXCLUDED.updated_by, updated_at = now()
  RETURNING i.part_id, i.quantity, i.updated_at
  INTO part_id, quantity, updated_at;

  INSERT INTO public.inventory_history (part_id, previous_quantity, quantity, changed_by)
  VALUES (_part_id, previous, _quantity, auth.uid());
  RETURN NEXT;
END;
$$;
GRANT EXECUTE ON FUNCTION public.record_stock_change(TEXT, INTEGER) TO authenticated;

CREATE POLICY "Employees can read part photos" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'part-photos'
    AND EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid())
  );
CREATE POLICY "Employees can upload part photos" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'part-photos'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid())
  );
CREATE POLICY "Employees can update their uploaded part photos" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'part-photos'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid())
  )
  WITH CHECK (
    bucket_id = 'part-photos'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid())
  );
CREATE POLICY "Employees can delete their uploaded part photos" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'part-photos'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid())
  );

ALTER PUBLICATION supabase_realtime ADD TABLE public.part_inventory;
ALTER PUBLICATION supabase_realtime ADD TABLE public.part_photos;