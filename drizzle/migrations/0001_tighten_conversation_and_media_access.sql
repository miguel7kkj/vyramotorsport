DROP POLICY IF EXISTS "Members add membership" ON public.conversation_members;
DROP POLICY IF EXISTS "Members insert conversations" ON public.conversations;
DROP POLICY IF EXISTS "Public media read" ON storage.objects;
CREATE POLICY "Signed-in users read avatars" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'avatars');
CREATE POLICY "Viewers read visible post media" ON storage.objects FOR SELECT TO authenticated USING (
  bucket_id = 'post-media' AND (
    owner_id = (select auth.uid()::text)
    OR EXISTS (SELECT 1 FROM public.post_media pm JOIN public.posts p ON p.id = pm.post_id
      WHERE pm.path = storage.objects.name AND (NOT p.is_hidden OR public.is_staff(auth.uid())) AND public.can_view_author(p.author_id))
  )
);