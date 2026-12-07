ALTER POLICY "Read follows" ON public.follows USING (
  follower_id = (SELECT auth.uid())
  OR (public.can_view_author(follower_id) AND public.can_view_author(following_id))
);
ALTER POLICY "Read likes" ON public.likes USING (
  user_id = (SELECT auth.uid())
  OR (public.can_view_author(user_id) AND EXISTS (
    SELECT 1 FROM public.posts p
    WHERE p.id = likes.post_id AND NOT p.is_hidden AND public.can_view_author(p.author_id)
  ))
);
ALTER POLICY "Read reposts" ON public.reposts USING (
  user_id = (SELECT auth.uid())
  OR (public.can_view_author(user_id) AND EXISTS (
    SELECT 1 FROM public.posts p
    WHERE p.id = reposts.post_id AND NOT p.is_hidden AND public.can_view_author(p.author_id)
  ))
);