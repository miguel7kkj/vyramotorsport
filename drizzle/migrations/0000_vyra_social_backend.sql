CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');
CREATE TYPE public.report_status AS ENUM ('open', 'reviewing', 'resolved', 'dismissed');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL DEFAULT 'user',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
CREATE OR REPLACE FUNCTION public.is_staff(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.has_role(_user_id, 'admin') OR public.has_role(_user_id, 'moderator')
$$;
CREATE POLICY "Users read own roles" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Staff read roles" ON public.user_roles FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));

CREATE TABLE public.modalities (
  slug text PRIMARY KEY,
  name text NOT NULL,
  short text NOT NULL,
  topic text NOT NULL DEFAULT '',
  hue integer NOT NULL DEFAULT 27,
  members_count integer NOT NULL DEFAULT 0 CHECK (members_count >= 0),
  logo_path text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.modalities TO anon, authenticated;
GRANT ALL ON public.modalities TO service_role;
ALTER TABLE public.modalities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Modalities are public" ON public.modalities FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text NOT NULL CHECK (username ~ '^[a-z0-9][a-z0-9._]{2,29}$'),
  display_name text NOT NULL CHECK (char_length(display_name) BETWEEN 1 AND 60),
  bio text NOT NULL DEFAULT '' CHECK (char_length(bio) <= 300),
  avatar_url text,
  cover_url text,
  favorite_modality text REFERENCES public.modalities(slug),
  is_private boolean NOT NULL DEFAULT false,
  is_suspended boolean NOT NULL DEFAULT false,
  followers_count integer NOT NULL DEFAULT 0 CHECK (followers_count >= 0),
  following_count integer NOT NULL DEFAULT 0 CHECK (following_count >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX profiles_username_lower_key ON public.profiles (lower(username));
GRANT SELECT ON public.profiles TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Profiles are readable" ON public.profiles FOR SELECT TO anon, authenticated USING (NOT is_suspended OR auth.uid() = id OR public.is_staff(auth.uid()));
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "Staff manage profiles" ON public.profiles FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

CREATE TABLE public.settings (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  theme text NOT NULL DEFAULT 'dark' CHECK (theme IN ('light','dark','amoled')),
  language text NOT NULL DEFAULT 'pt-BR' CHECK (language IN ('pt-BR','en','es')),
  glass_enabled boolean NOT NULL DEFAULT true,
  glass_strength integer NOT NULL DEFAULT 70 CHECK (glass_strength BETWEEN 0 AND 100),
  notify_likes boolean NOT NULL DEFAULT true,
  notify_comments boolean NOT NULL DEFAULT true,
  notify_follows boolean NOT NULL DEFAULT true,
  notify_messages boolean NOT NULL DEFAULT true,
  dm_policy text NOT NULL DEFAULT 'everyone' CHECK (dm_policy IN ('everyone','following','nobody')),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.settings TO authenticated;
GRANT ALL ON public.settings TO service_role;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own settings" ON public.settings FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE base text; candidate text;
BEGIN
  base := lower(regexp_replace(coalesce(nullif(NEW.raw_user_meta_data->>'username',''), split_part(coalesce(NEW.email,'piloto'),'@',1)), '[^a-zA-Z0-9._]', '', 'g'));
  base := left(coalesce(nullif(base,''),'piloto'), 24);
  IF char_length(base) < 3 THEN base := 'piloto' || left(replace(NEW.id::text,'-',''),6); END IF;
  candidate := base;
  IF EXISTS (SELECT 1 FROM public.profiles WHERE lower(username) = lower(candidate)) THEN candidate := base || left(replace(NEW.id::text,'-',''),6); END IF;
  INSERT INTO public.profiles (id, username, display_name, avatar_url)
  VALUES (NEW.id, candidate, left(coalesce(nullif(NEW.raw_user_meta_data->>'display_name',''), candidate),60), NEW.raw_user_meta_data->>'avatar_url');
  INSERT INTO public.settings (user_id, language) VALUES (NEW.id, coalesce(nullif(NEW.raw_user_meta_data->>'language',''),'pt-BR'));
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user') ON CONFLICT DO NOTHING;
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE public.blocks (
  blocker_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  blocked_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (blocker_id, blocked_id),
  CHECK (blocker_id <> blocked_id)
);
GRANT SELECT, INSERT, DELETE ON public.blocks TO authenticated;
GRANT ALL ON public.blocks TO service_role;
ALTER TABLE public.blocks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own blocks" ON public.blocks FOR SELECT TO authenticated USING (auth.uid() = blocker_id);
CREATE POLICY "Create own blocks" ON public.blocks FOR INSERT TO authenticated WITH CHECK (auth.uid() = blocker_id);
CREATE POLICY "Delete own blocks" ON public.blocks FOR DELETE TO authenticated USING (auth.uid() = blocker_id);

CREATE TABLE public.follows (
  follower_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  following_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (follower_id, following_id),
  CHECK (follower_id <> following_id)
);
GRANT SELECT, INSERT, DELETE ON public.follows TO authenticated;
GRANT ALL ON public.follows TO service_role;
ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read follows" ON public.follows FOR SELECT TO authenticated USING (true);
CREATE POLICY "Follow as self" ON public.follows FOR INSERT TO authenticated WITH CHECK (auth.uid() = follower_id);
CREATE POLICY "Unfollow as self" ON public.follows FOR DELETE TO authenticated USING (auth.uid() = follower_id);

CREATE OR REPLACE FUNCTION public.is_blocked_between(a uuid, b uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.blocks WHERE (blocker_id = a AND blocked_id = b) OR (blocker_id = b AND blocked_id = a))
$$;
CREATE OR REPLACE FUNCTION public.can_view_author(author uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = author AND NOT p.is_suspended AND (NOT p.is_private OR p.id = auth.uid() OR public.is_staff(auth.uid()) OR EXISTS (SELECT 1 FROM public.follows f WHERE f.follower_id = auth.uid() AND f.following_id = p.id)))
  AND NOT public.is_blocked_between(author, auth.uid())
$$;

CREATE TABLE public.posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  body text NOT NULL DEFAULT '' CHECK (char_length(body) <= 500),
  modality_slug text REFERENCES public.modalities(slug),
  likes_count integer NOT NULL DEFAULT 0 CHECK (likes_count >= 0),
  comments_count integer NOT NULL DEFAULT 0 CHECK (comments_count >= 0),
  reposts_count integer NOT NULL DEFAULT 0 CHECK (reposts_count >= 0),
  views_count integer NOT NULL DEFAULT 0 CHECK (views_count >= 0),
  is_hidden boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (char_length(body) > 0 OR modality_slug IS NOT NULL)
);
CREATE INDEX posts_feed_idx ON public.posts (created_at DESC, id DESC) WHERE NOT is_hidden;
CREATE INDEX posts_author_idx ON public.posts (author_id, created_at DESC);
CREATE INDEX posts_modality_idx ON public.posts (modality_slug, created_at DESC);
GRANT SELECT ON public.posts TO anon;
GRANT SELECT, INSERT, DELETE ON public.posts TO authenticated;
GRANT UPDATE (body, modality_slug, updated_at) ON public.posts TO authenticated;
GRANT ALL ON public.posts TO service_role;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Visible posts" ON public.posts FOR SELECT TO anon, authenticated USING ((NOT is_hidden AND public.can_view_author(author_id)) OR author_id = auth.uid() OR public.is_staff(auth.uid()));
CREATE POLICY "Create own posts" ON public.posts FOR INSERT TO authenticated WITH CHECK (auth.uid() = author_id AND NOT public.is_blocked_between(author_id, auth.uid()));
CREATE POLICY "Edit own posts" ON public.posts FOR UPDATE TO authenticated USING (auth.uid() = author_id) WITH CHECK (auth.uid() = author_id);
CREATE POLICY "Delete own posts" ON public.posts FOR DELETE TO authenticated USING (auth.uid() = author_id OR public.is_staff(auth.uid()));

CREATE TABLE public.post_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  path text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('image','video')),
  position integer NOT NULL DEFAULT 0,
  width integer,
  height integer,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX post_media_post_idx ON public.post_media (post_id, position);
GRANT SELECT ON public.post_media TO anon, authenticated;
GRANT INSERT, DELETE ON public.post_media TO authenticated;
GRANT ALL ON public.post_media TO service_role;
ALTER TABLE public.post_media ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read post media" ON public.post_media FOR SELECT TO anon, authenticated USING (EXISTS (SELECT 1 FROM public.posts p WHERE p.id = post_id AND (NOT p.is_hidden OR p.author_id = auth.uid())));
CREATE POLICY "Add media to own post" ON public.post_media FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM public.posts p WHERE p.id = post_id AND p.author_id = auth.uid()));
CREATE POLICY "Delete own post media" ON public.post_media FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM public.posts p WHERE p.id = post_id AND p.author_id = auth.uid()));

CREATE TABLE public.likes (user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE, post_id uuid NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE, created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(user_id, post_id));
CREATE INDEX likes_post_idx ON public.likes(post_id);
GRANT SELECT, INSERT, DELETE ON public.likes TO authenticated;
GRANT ALL ON public.likes TO service_role;
ALTER TABLE public.likes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read likes" ON public.likes FOR SELECT TO authenticated USING (true);
CREATE POLICY "Like as self" ON public.likes FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Unlike as self" ON public.likes FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE TABLE public.comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  author_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  parent_id uuid REFERENCES public.comments(id) ON DELETE CASCADE,
  body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 500),
  is_hidden boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX comments_post_idx ON public.comments(post_id, created_at);
GRANT SELECT ON public.comments TO anon;
GRANT SELECT, INSERT, DELETE ON public.comments TO authenticated;
GRANT ALL ON public.comments TO service_role;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read comments" ON public.comments FOR SELECT TO anon, authenticated USING (NOT is_hidden OR author_id = auth.uid() OR public.is_staff(auth.uid()));
CREATE POLICY "Comment as self" ON public.comments FOR INSERT TO authenticated WITH CHECK (auth.uid() = author_id);
CREATE POLICY "Delete own comments" ON public.comments FOR DELETE TO authenticated USING (auth.uid() = author_id OR public.is_staff(auth.uid()));

CREATE TABLE public.reposts (user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE, post_id uuid NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE, created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(user_id, post_id));
GRANT SELECT, INSERT, DELETE ON public.reposts TO authenticated;
GRANT ALL ON public.reposts TO service_role;
ALTER TABLE public.reposts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read reposts" ON public.reposts FOR SELECT TO authenticated USING (true);
CREATE POLICY "Repost as self" ON public.reposts FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Undo repost" ON public.reposts FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE TABLE public.bookmarks (user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE, post_id uuid NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE, created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(user_id, post_id));
GRANT SELECT, INSERT, DELETE ON public.bookmarks TO authenticated;
GRANT ALL ON public.bookmarks TO service_role;
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own bookmarks" ON public.bookmarks FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.hashtags (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tag text NOT NULL UNIQUE CHECK (tag ~ '^[a-z0-9_]{1,50}$'), posts_count integer NOT NULL DEFAULT 0, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.post_hashtags (post_id uuid NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE, hashtag_id uuid NOT NULL REFERENCES public.hashtags(id) ON DELETE CASCADE, PRIMARY KEY(post_id, hashtag_id));
GRANT SELECT ON public.hashtags TO anon, authenticated;
GRANT SELECT ON public.post_hashtags TO anon, authenticated;
GRANT ALL ON public.hashtags TO service_role;
GRANT ALL ON public.post_hashtags TO service_role;
ALTER TABLE public.hashtags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_hashtags ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read hashtags" ON public.hashtags FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Read post hashtags" ON public.post_hashtags FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.post_views (post_id uuid NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE, user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE, viewed_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(post_id,user_id));
GRANT INSERT ON public.post_views TO authenticated;
GRANT ALL ON public.post_views TO service_role;
ALTER TABLE public.post_views ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Track own views" ON public.post_views FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  actor_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('liked','commented','mentioned','followed','reposted','messaged')),
  post_id uuid REFERENCES public.posts(id) ON DELETE CASCADE,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX notifications_user_idx ON public.notifications(user_id, created_at DESC);
GRANT SELECT, UPDATE (read_at), DELETE ON public.notifications TO authenticated;
GRANT ALL ON public.notifications TO service_role;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own notifications" ON public.notifications FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Read own notifications" ON public.notifications FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Delete own notifications" ON public.notifications FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.notify(target uuid, actor uuid, kind text, post uuid DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE allowed boolean := true;
BEGIN
  IF target IS NULL OR target = actor OR public.is_blocked_between(target, actor) THEN RETURN; END IF;
  SELECT CASE kind WHEN 'liked' THEN notify_likes WHEN 'commented' THEN notify_comments WHEN 'followed' THEN notify_follows WHEN 'messaged' THEN notify_messages ELSE true END INTO allowed FROM public.settings WHERE user_id = target;
  IF coalesce(allowed,true) AND NOT EXISTS (SELECT 1 FROM public.notifications n WHERE n.user_id=target AND n.actor_id=actor AND n.type=kind AND n.post_id IS NOT DISTINCT FROM post AND n.created_at > now() - interval '5 minutes') THEN
    INSERT INTO public.notifications(user_id,actor_id,type,post_id) VALUES(target,actor,kind,post);
  END IF;
END;
$$;

CREATE TABLE public.conversations (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), last_message_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.conversation_members (conversation_id uuid NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE, user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE, last_read_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(conversation_id,user_id));
CREATE TABLE public.messages (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), conversation_id uuid NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE, sender_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE, body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 2000), shared_post_id uuid REFERENCES public.posts(id) ON DELETE SET NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX messages_conversation_idx ON public.messages(conversation_id, created_at);
GRANT SELECT, INSERT ON public.conversations TO authenticated;
GRANT SELECT, INSERT, UPDATE (last_read_at) ON public.conversation_members TO authenticated;
GRANT SELECT, INSERT ON public.messages TO authenticated;
GRANT ALL ON public.conversations TO service_role;
GRANT ALL ON public.conversation_members TO service_role;
GRANT ALL ON public.messages TO service_role;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.is_member(conv uuid, uid uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT EXISTS (SELECT 1 FROM public.conversation_members WHERE conversation_id=conv AND user_id=uid) $$;
CREATE POLICY "Members read conversations" ON public.conversations FOR SELECT TO authenticated USING (public.is_member(id,auth.uid()));
CREATE POLICY "Members insert conversations" ON public.conversations FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Members read membership" ON public.conversation_members FOR SELECT TO authenticated USING (public.is_member(conversation_id,auth.uid()));
CREATE POLICY "Members add membership" ON public.conversation_members FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Members update read state" ON public.conversation_members FOR UPDATE TO authenticated USING (auth.uid()=user_id AND public.is_member(conversation_id,auth.uid())) WITH CHECK (auth.uid()=user_id);
CREATE POLICY "Members read messages" ON public.messages FOR SELECT TO authenticated USING (public.is_member(conversation_id,auth.uid()));
CREATE POLICY "Members send messages" ON public.messages FOR INSERT TO authenticated WITH CHECK (auth.uid()=sender_id AND public.is_member(conversation_id,auth.uid()));

CREATE OR REPLACE FUNCTION public.start_conversation(target uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE conv uuid; policy text;
BEGIN
  IF auth.uid() IS NULL OR target=auth.uid() OR public.is_blocked_between(target,auth.uid()) THEN RAISE EXCEPTION 'Conversation unavailable'; END IF;
  SELECT dm_policy INTO policy FROM public.settings WHERE user_id=target;
  IF policy='nobody' OR (policy='following' AND NOT EXISTS(SELECT 1 FROM public.follows WHERE follower_id=target AND following_id=auth.uid())) THEN RAISE EXCEPTION 'Messages are restricted'; END IF;
  SELECT c.id INTO conv FROM public.conversations c JOIN public.conversation_members a ON a.conversation_id=c.id AND a.user_id=auth.uid() JOIN public.conversation_members b ON b.conversation_id=c.id AND b.user_id=target LIMIT 1;
  IF conv IS NULL THEN
    INSERT INTO public.conversations DEFAULT VALUES RETURNING id INTO conv;
    INSERT INTO public.conversation_members(conversation_id,user_id) VALUES(conv,auth.uid()),(conv,target);
  END IF;
  RETURN conv;
END;
$$;
GRANT EXECUTE ON FUNCTION public.start_conversation(uuid) TO authenticated;

CREATE TABLE public.reports (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), reporter_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE, post_id uuid REFERENCES public.posts(id) ON DELETE CASCADE, reported_user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE, reason text NOT NULL CHECK (char_length(reason) BETWEEN 3 AND 500), status public.report_status NOT NULL DEFAULT 'open', resolution_note text NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now(), reviewed_at timestamptz, CHECK(post_id IS NOT NULL OR reported_user_id IS NOT NULL));
GRANT SELECT, INSERT ON public.reports TO authenticated;
GRANT UPDATE (status,resolution_note,reviewed_at) ON public.reports TO authenticated;
GRANT ALL ON public.reports TO service_role;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Reporters and staff read reports" ON public.reports FOR SELECT TO authenticated USING (auth.uid()=reporter_id OR public.is_staff(auth.uid()));
CREATE POLICY "Create reports" ON public.reports FOR INSERT TO authenticated WITH CHECK (auth.uid()=reporter_id);
CREATE POLICY "Staff resolve reports" ON public.reports FOR UPDATE TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

CREATE OR REPLACE FUNCTION public.sanitize_new_post() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN NEW.likes_count=0; NEW.comments_count=0; NEW.reposts_count=0; NEW.views_count=0; NEW.is_hidden=false; NEW.updated_at=now(); RETURN NEW; END $$;
CREATE TRIGGER sanitize_post BEFORE INSERT ON public.posts FOR EACH ROW EXECUTE FUNCTION public.sanitize_new_post();
CREATE OR REPLACE FUNCTION public.rate_limit() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ DECLARE n integer; BEGIN IF TG_TABLE_NAME='posts' THEN SELECT count(*) INTO n FROM public.posts WHERE author_id=auth.uid() AND created_at>now()-interval '1 minute'; IF n>=5 THEN RAISE EXCEPTION 'Rate limit exceeded'; END IF; ELSIF TG_TABLE_NAME='comments' THEN SELECT count(*) INTO n FROM public.comments WHERE author_id=auth.uid() AND created_at>now()-interval '1 minute'; IF n>=15 THEN RAISE EXCEPTION 'Rate limit exceeded'; END IF; ELSIF TG_TABLE_NAME='messages' THEN SELECT count(*) INTO n FROM public.messages WHERE sender_id=auth.uid() AND created_at>now()-interval '1 minute'; IF n>=40 THEN RAISE EXCEPTION 'Rate limit exceeded'; END IF; END IF; RETURN NEW; END $$;
CREATE TRIGGER rate_posts BEFORE INSERT ON public.posts FOR EACH ROW EXECUTE FUNCTION public.rate_limit();
CREATE TRIGGER rate_comments BEFORE INSERT ON public.comments FOR EACH ROW EXECUTE FUNCTION public.rate_limit();
CREATE TRIGGER rate_messages BEFORE INSERT ON public.messages FOR EACH ROW EXECUTE FUNCTION public.rate_limit();

CREATE OR REPLACE FUNCTION public.like_change() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE owner uuid; BEGIN IF TG_OP='INSERT' THEN UPDATE public.posts SET likes_count=likes_count+1 WHERE id=NEW.post_id RETURNING author_id INTO owner; PERFORM public.notify(owner,NEW.user_id,'liked',NEW.post_id); RETURN NEW; ELSE UPDATE public.posts SET likes_count=greatest(likes_count-1,0) WHERE id=OLD.post_id; RETURN OLD; END IF; END $$;
CREATE TRIGGER like_changed AFTER INSERT OR DELETE ON public.likes FOR EACH ROW EXECUTE FUNCTION public.like_change();
CREATE OR REPLACE FUNCTION public.repost_change() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE owner uuid; BEGIN IF TG_OP='INSERT' THEN UPDATE public.posts SET reposts_count=reposts_count+1 WHERE id=NEW.post_id RETURNING author_id INTO owner; PERFORM public.notify(owner,NEW.user_id,'reposted',NEW.post_id); RETURN NEW; ELSE UPDATE public.posts SET reposts_count=greatest(reposts_count-1,0) WHERE id=OLD.post_id; RETURN OLD; END IF; END $$;
CREATE TRIGGER repost_changed AFTER INSERT OR DELETE ON public.reposts FOR EACH ROW EXECUTE FUNCTION public.repost_change();
CREATE OR REPLACE FUNCTION public.comment_change() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE owner uuid; BEGIN IF TG_OP='INSERT' THEN UPDATE public.posts SET comments_count=comments_count+1 WHERE id=NEW.post_id RETURNING author_id INTO owner; PERFORM public.notify(owner,NEW.author_id,'commented',NEW.post_id); RETURN NEW; ELSE UPDATE public.posts SET comments_count=greatest(comments_count-1,0) WHERE id=OLD.post_id; RETURN OLD; END IF; END $$;
CREATE TRIGGER comment_changed AFTER INSERT OR DELETE ON public.comments FOR EACH ROW EXECUTE FUNCTION public.comment_change();
CREATE OR REPLACE FUNCTION public.follow_change() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN IF TG_OP='INSERT' THEN UPDATE public.profiles SET followers_count=followers_count+1 WHERE id=NEW.following_id; UPDATE public.profiles SET following_count=following_count+1 WHERE id=NEW.follower_id; PERFORM public.notify(NEW.following_id,NEW.follower_id,'followed'); RETURN NEW; ELSE UPDATE public.profiles SET followers_count=greatest(followers_count-1,0) WHERE id=OLD.following_id; UPDATE public.profiles SET following_count=greatest(following_count-1,0) WHERE id=OLD.follower_id; RETURN OLD; END IF; END $$;
CREATE TRIGGER follow_changed AFTER INSERT OR DELETE ON public.follows FOR EACH ROW EXECUTE FUNCTION public.follow_change();
CREATE OR REPLACE FUNCTION public.view_change() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN UPDATE public.posts SET views_count=views_count+1 WHERE id=NEW.post_id; RETURN NEW; END $$;
CREATE TRIGGER view_changed AFTER INSERT ON public.post_views FOR EACH ROW EXECUTE FUNCTION public.view_change();

CREATE OR REPLACE FUNCTION public.process_post_tags() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE m text; hid uuid; owner uuid; BEGIN FOR m IN SELECT DISTINCT lower(x[1]) FROM regexp_matches(NEW.body,'#([A-Za-z0-9_]+)','g') x LOOP INSERT INTO public.hashtags(tag,posts_count) VALUES(left(m,50),1) ON CONFLICT(tag) DO UPDATE SET posts_count=public.hashtags.posts_count+1 RETURNING id INTO hid; INSERT INTO public.post_hashtags(post_id,hashtag_id) VALUES(NEW.id,hid) ON CONFLICT DO NOTHING; END LOOP; FOR m IN SELECT DISTINCT lower(x[1]) FROM regexp_matches(NEW.body,'@([A-Za-z0-9._]+)','g') x LOOP SELECT id INTO owner FROM public.profiles WHERE lower(username)=m LIMIT 1; PERFORM public.notify(owner,NEW.author_id,'mentioned',NEW.id); END LOOP; RETURN NEW; END $$;
CREATE TRIGGER process_post_tags AFTER INSERT ON public.posts FOR EACH ROW EXECUTE FUNCTION public.process_post_tags();
CREATE OR REPLACE FUNCTION public.message_change() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE member RECORD; BEGIN UPDATE public.conversations SET last_message_at=NEW.created_at WHERE id=NEW.conversation_id; UPDATE public.conversation_members SET last_read_at=NEW.created_at WHERE conversation_id=NEW.conversation_id AND user_id=NEW.sender_id; FOR member IN SELECT user_id FROM public.conversation_members WHERE conversation_id=NEW.conversation_id AND user_id<>NEW.sender_id LOOP PERFORM public.notify(member.user_id,NEW.sender_id,'messaged',NEW.shared_post_id); END LOOP; RETURN NEW; END $$;
CREATE TRIGGER message_changed AFTER INSERT ON public.messages FOR EACH ROW EXECUTE FUNCTION public.message_change();

CREATE POLICY "Public media read" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id IN ('avatars','post-media'));
CREATE POLICY "Users upload own media" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id IN ('avatars','post-media') AND (storage.foldername(name))[1]=auth.uid()::text);
CREATE POLICY "Users update own media" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id IN ('avatars','post-media') AND owner_id=auth.uid()::text);
CREATE POLICY "Users delete own media" ON storage.objects FOR DELETE TO authenticated USING (bucket_id IN ('avatars','post-media') AND owner_id=auth.uid()::text);

ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
