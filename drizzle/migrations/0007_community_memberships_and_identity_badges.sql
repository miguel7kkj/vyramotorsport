CREATE TABLE public.modality_members (
  modality_slug text NOT NULL REFERENCES public.modalities(slug) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  PRIMARY KEY (modality_slug, user_id)
);
GRANT SELECT, INSERT, DELETE ON public.modality_members TO authenticated;
GRANT ALL ON public.modality_members TO service_role;
ALTER TABLE public.modality_members ENABLE ROW LEVEL SECURITY;
CREATE INDEX modality_members_user_id_idx ON public.modality_members (user_id, modality_slug);
CREATE POLICY "Members read own community memberships" ON public.modality_members
  FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Members join communities" ON public.modality_members
  FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Members leave communities" ON public.modality_members
  FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.modality_member_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.modalities SET members_count = members_count + 1 WHERE slug = NEW.modality_slug;
    RETURN NEW;
  END IF;
  UPDATE public.modalities SET members_count = greatest(0, members_count - 1) WHERE slug = OLD.modality_slug;
  RETURN OLD;
END;
$$;
REVOKE ALL ON FUNCTION public.modality_member_change() FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.modality_member_change() TO service_role;
CREATE TRIGGER modality_member_change
AFTER INSERT OR DELETE ON public.modality_members
FOR EACH ROW EXECUTE FUNCTION public.modality_member_change();

CREATE OR REPLACE FUNCTION public.can_manage_badges()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = (select auth.uid())
      AND p.username IN ('vyra', 'dnc')
      AND public.has_role(p.id, 'admin')
  );
$$;
REVOKE ALL ON FUNCTION public.can_manage_badges() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.can_manage_badges() TO authenticated, service_role;

CREATE TABLE public.profile_badges (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  badge text NOT NULL CHECK (badge IN ('developer', 'administration', 'official', 'owner')),
  granted_by uuid NOT NULL REFERENCES public.profiles(id),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, badge)
);
GRANT SELECT, INSERT, DELETE ON public.profile_badges TO authenticated;
GRANT ALL ON public.profile_badges TO service_role;
ALTER TABLE public.profile_badges ENABLE ROW LEVEL SECURITY;
CREATE INDEX profile_badges_granted_by_idx ON public.profile_badges (granted_by);
CREATE POLICY "Viewers read visible profile badges" ON public.profile_badges
  FOR SELECT TO authenticated USING (public.can_view_author(user_id));
CREATE POLICY "VYRA and DNC grant badges" ON public.profile_badges
  FOR INSERT TO authenticated WITH CHECK ((select public.can_manage_badges()) AND granted_by = (select auth.uid()));
CREATE POLICY "VYRA and DNC remove badges" ON public.profile_badges
  FOR DELETE TO authenticated USING ((select public.can_manage_badges()));

INSERT INTO public.profile_badges (user_id, badge, granted_by)
SELECT p.id, 'official', p.id FROM public.profiles p WHERE p.username = 'vyra'
ON CONFLICT DO NOTHING;
INSERT INTO public.profile_badges (user_id, badge, granted_by)
SELECT p.id, 'administration', p.id FROM public.profiles p WHERE p.username IN ('vyra', 'dnc')
ON CONFLICT DO NOTHING;