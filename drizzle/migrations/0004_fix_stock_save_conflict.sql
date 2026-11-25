CREATE OR REPLACE FUNCTION public.record_stock_change(_part_id text, _quantity integer)
 RETURNS TABLE(part_id text, quantity integer, updated_at timestamp with time zone)
 LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
#variable_conflict use_column
DECLARE previous INTEGER;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = auth.uid()) THEN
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
  RETURNING i.part_id, i.quantity, i.updated_at INTO part_id, quantity, updated_at;
  INSERT INTO public.inventory_history (part_id, previous_quantity, quantity, changed_by)
  VALUES (_part_id, previous, _quantity, auth.uid());
  RETURN NEXT;
END;
$function$;