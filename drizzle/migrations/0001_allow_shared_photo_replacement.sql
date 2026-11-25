DROP POLICY "Employees can update their uploaded part photos" ON storage.objects;
CREATE POLICY "Employees can update shared part photos" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'part-photos'
    AND EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid())
  )
  WITH CHECK (
    bucket_id = 'part-photos'
    AND EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid())
  );

DROP POLICY "Employees can delete their uploaded part photos" ON storage.objects;
CREATE POLICY "Employees can delete shared part photos" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'part-photos'
    AND EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid())
  );