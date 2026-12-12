import { useInfiniteQuery, useMutation, useQuery, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { isProfileBadge, type Profile, type SocialPost } from "@/lib/types";
import { relativeDate } from "@/lib/relative-date";

/** Real social data layer (Phase 3): feed, posts, media, likes, saves, reposts, comments, follows. */
export const PAGE_SIZE = 10;
export const MEDIA_BUCKET = "post-media";
const BADGE_SELECT = "badges:profile_badges!user_id(badge)";
const POST_SELECT = `id, body, modality_slug, created_at, likes_count, comments_count, reposts_count, views_count, author:profiles!posts_author_id_fkey(id, username, display_name, bio, avatar_url, cover_url, favorite_modality, followers_count, following_count, is_private, is_verified, ${BADGE_SELECT}), post_media(id, path, kind, position)`;

type ProfileRow = { id: string; username: string; display_name: string; bio: string; avatar_url: string | null; cover_url: string | null; favorite_modality: string | null; followers_count: number; following_count: number; is_private: boolean; is_verified: boolean; badges?: { badge: string }[] | null };
export const hueFor = (id: string) => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);
export const toProfile = (r: ProfileRow): Profile => ({ id: r.id, username: r.username, name: r.display_name, bio: r.bio, avatarUrl: r.avatar_url, coverUrl: r.cover_url, modality: r.favorite_modality, followers: r.followers_count, following: r.following_count, isPrivate: r.is_private, verified: r.is_verified, badges: (r.badges ?? []).map((item) => item.badge).filter(isProfileBadge), hue: hueFor(r.id) });

async function currentUserId() { const { data } = await supabase.auth.getSession(); return data.session?.user.id ?? null; }

async function hydrate(rows: any[]): Promise<SocialPost[]> {
  if (!rows.length) return [];
  const uid = await currentUserId();
  const ids = rows.map((r) => r.id as string);
  const paths = rows.flatMap((r) => (r.post_media ?? []).map((m: any) => m.path as string));
  const [likes, saves, reposts, signed] = await Promise.all([
    uid ? supabase.from("likes").select("post_id").eq("user_id", uid).in("post_id", ids) : Promise.resolve({ data: [] }),
    uid ? supabase.from("bookmarks").select("post_id").eq("user_id", uid).in("post_id", ids) : Promise.resolve({ data: [] }),
    uid ? supabase.from("reposts").select("post_id").eq("user_id", uid).in("post_id", ids) : Promise.resolve({ data: [] }),
    paths.length ? supabase.storage.from(MEDIA_BUCKET).createSignedUrls(paths, 3600) : Promise.resolve({ data: [] }),
  ]);
  const set = (d: { post_id: string }[] | null) => new Set((d ?? []).map((x) => x.post_id));
  const L = set(likes.data as any), S = set(saves.data as any), R = set(reposts.data as any);
  const urls = new Map(((signed.data ?? []) as { path: string | null; signedUrl: string }[]).map((s) => [s.path, s.signedUrl]));
  return rows.map((r) => ({
    id: r.id, author: toProfile(r.author), text: r.body, modality: r.modality_slug, createdAt: r.created_at,
    likes: r.likes_count, comments: r.comments_count, reposts: r.reposts_count, views: r.views_count,
    media: [...(r.post_media ?? [])].sort((a: any, b: any) => a.position - b.position).map((m: any) => ({ id: m.id, kind: m.kind, position: m.position, url: urls.get(m.path) ?? "" })),
    liked: L.has(r.id), saved: S.has(r.id), reposted: R.has(r.id),
  }));
}

export type FeedKind = { type: "forYou" } | { type: "following" } | { type: "author"; authorId: string; mediaOnly?: boolean } | { type: "modality"; slug: string } | { type: "saved" };

async function fetchPage(kind: FeedKind, cursor: string | null) {
  const uid = await currentUserId();
  let q = supabase.from("posts").select(POST_SELECT).order("created_at", { ascending: false }).limit(PAGE_SIZE);
  if (cursor) q = q.lt("created_at", cursor);
  if (kind.type === "following") {
    if (!uid) return [];
    const { data } = await supabase.from("follows").select("following_id").eq("follower_id", uid);
    q = q.in("author_id", [uid, ...(data ?? []).map((f) => f.following_id)]);
  }
  if (kind.type === "author") q = q.eq("author_id", kind.authorId);
  if (kind.type === "modality") q = q.eq("modality_slug", kind.slug);
  if (kind.type === "saved") {
    if (!uid) return [];
    const { data } = await supabase.from("bookmarks").select("post_id").eq("user_id", uid);
    q = q.in("id", (data ?? []).map((b) => b.post_id));
  }
  const { data, error } = await q;
  if (error) throw error;
  let posts = await hydrate(data ?? []);
  if (kind.type === "author" && kind.mediaOnly) posts = posts.filter((p) => p.media.length);
  return posts;
}

export const feedKey = (kind: FeedKind) => ["feed", kind] as const;
export function useFeed(kind: FeedKind) {
  return useInfiniteQuery({
    queryKey: feedKey(kind),
    initialPageParam: null as string | null,
    queryFn: ({ pageParam }) => fetchPage(kind, pageParam),
    getNextPageParam: (last) => (last.length === PAGE_SIZE ? last.at(-1)?.createdAt ?? null : null),
  });
}

/** Optimistically patch a post in every cached feed. */
function patchPost(qc: ReturnType<typeof useQueryClient>, id: string, fn: (p: SocialPost) => SocialPost) {
  qc.setQueriesData<InfiniteData<SocialPost[]>>({ queryKey: ["feed"] }, (d) => d && { ...d, pages: d.pages.map((pg) => pg.map((p) => (p.id === id ? fn(p) : p))) });
}

type Toggle = "like" | "save" | "repost";
const TABLE = { like: "likes", save: "bookmarks", repost: "reposts" } as const;
const FIELD = { like: ["liked", "likes"], save: ["saved", null], repost: ["reposted", "reposts"] } as const;
export function useToggle(kind: Toggle) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ post, on }: { post: SocialPost; on: boolean }) => {
      const uid = await currentUserId();
      if (!uid) throw new Error("auth");
      const t = supabase.from(TABLE[kind]);
      const { error } = on ? await t.insert({ user_id: uid, post_id: post.id }) : await t.delete().eq("user_id", uid).eq("post_id", post.id);
      if (error && error.code !== "23505") throw error;
    },
    onMutate: ({ post, on }) => {
      const [flag, count] = FIELD[kind];
      patchPost(qc, post.id, (p) => ({ ...p, [flag]: on, ...(count ? { [count]: Math.max(0, p[count] + (on ? 1 : -1)) } : {}) }));
    },
    onError: (_e, { post }) => patchPost(qc, post.id, () => post),
    onSettled: () => { if (kind === "save") void qc.invalidateQueries({ queryKey: feedKey({ type: "saved" }) }); },
  });
}

const seen = new Set<string>();
export async function trackView(postId: string) {
  if (seen.has(postId)) return;
  seen.add(postId);
  const uid = await currentUserId();
  if (uid) await supabase.from("post_views").upsert({ post_id: postId, user_id: uid }, { onConflict: "post_id,user_id", ignoreDuplicates: true });
}

export const MAX_FILES = 4;
export const MAX_BYTES = 50 * 1024 * 1024;
export const isValidMedia = (f: { type: string; size: number }) => /^(image\/(jpeg|png|webp|gif)|video\/(mp4|webm|quicktime))$/.test(f.type) && f.size > 0 && f.size <= MAX_BYTES;

export function useCreatePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ body, modality, files, onProgress }: { body: string; modality: string | null; files: File[]; onProgress?: (done: number, total: number) => void }) => {
      const uid = await currentUserId();
      if (!uid) throw new Error("auth");
      const { data: post, error } = await supabase.from("posts").insert({ author_id: uid, body: body.trim(), modality_slug: modality }).select("id").single();
      if (error) throw error;
      const total = files.length;
      onProgress?.(0, total);
      for (const [i, f] of files.entries()) {
        const ext = (f.name.split(".").pop() ?? "bin").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5);
        const path = `${uid}/${post.id}/${i}-${crypto.randomUUID()}.${ext}`;
        const up = await supabase.storage.from(MEDIA_BUCKET).upload(path, f, { contentType: f.type, upsert: false });
        if (up.error) { await supabase.from("posts").delete().eq("id", post.id); throw up.error; }
        const m = await supabase.from("post_media").insert({ post_id: post.id, path, kind: f.type.startsWith("video") ? "video" : "image", position: i });
        if (m.error) throw m.error;
        onProgress?.(i + 1, total);
      }
      return post.id;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["feed"] }),
  });
}

export function useDeletePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("posts").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["feed"] }),
  });
}

export type CommentItem = { id: string; body: string; createdAt: string; parentId: string | null; author: Profile };
export function useComments(postId: string, enabled: boolean) {
  return useQuery({
    queryKey: ["comments", postId], enabled,
    queryFn: async (): Promise<CommentItem[]> => {
      const { data, error } = await supabase.from("comments").select("id, body, created_at, parent_id, author:profiles!comments_author_id_fkey(id, username, display_name, bio, avatar_url, cover_url, favorite_modality, followers_count, following_count, is_private, is_verified, ${BADGE_SELECT})").eq("post_id", postId).order("created_at").limit(200);
      if (error) throw error;
      return (data ?? []).map((c: any) => ({ id: c.id, body: c.body, createdAt: c.created_at, parentId: c.parent_id, author: toProfile(c.author) }));
    },
  });
}
export function useAddComment(post: SocialPost) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ body, parentId }: { body: string; parentId: string | null }) => {
      const uid = await currentUserId();
      if (!uid) throw new Error("auth");
      const { error } = await supabase.from("comments").insert({ post_id: post.id, author_id: uid, body: body.trim(), parent_id: parentId });
      if (error) throw error;
    },
    onSuccess: () => { patchPost(qc, post.id, (p) => ({ ...p, comments: p.comments + 1 })); void qc.invalidateQueries({ queryKey: ["comments", post.id] }); },
  });
}

export function useProfileByUsername(username: string) {
  return useQuery({
    queryKey: ["profile", username.toLowerCase()],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select(`id, username, display_name, bio, avatar_url, cover_url, favorite_modality, followers_count, following_count, is_private, is_verified, ${BADGE_SELECT}`).ilike("username", username).maybeSingle();
      if (error) throw error;
      return data ? toProfile(data) : null;
    },
  });
}
export function useIsFollowing(targetId: string | undefined) {
  return useQuery({
    queryKey: ["following", targetId], enabled: !!targetId,
    queryFn: async () => {
      const uid = await currentUserId();
      if (!uid || !targetId) return false;
      const { data } = await supabase.from("follows").select("following_id").eq("follower_id", uid).eq("following_id", targetId).maybeSingle();
      return !!data;
    },
  });
}
export function useFollow() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ targetId, on }: { targetId: string; on: boolean }) => {
      const uid = await currentUserId();
      if (!uid) throw new Error("auth");
      const t = supabase.from("follows");
      const { error } = on ? await t.insert({ follower_id: uid, following_id: targetId }) : await t.delete().eq("follower_id", uid).eq("following_id", targetId);
      if (error && error.code !== "23505") throw error;
    },
    onMutate: ({ targetId, on }) => qc.setQueryData(["following", targetId], on),
    onSettled: (_d, _e, { targetId }) => { void qc.invalidateQueries({ queryKey: ["following", targetId] }); void qc.invalidateQueries({ queryKey: ["profile"] }); void qc.invalidateQueries({ queryKey: feedKey({ type: "following" }) }); },
  });
}

export function useFollowList(userId: string | undefined, kind: "followers" | "following", enabled: boolean) {
  return useQuery({
    queryKey: ["follow-list", userId, kind], enabled: enabled && !!userId,
    queryFn: async (): Promise<Profile[]> => {
      if (!userId) return [];
      const column = kind === "followers" ? "following_id" : "follower_id";
      const related = kind === "followers" ? "follower_id" : "following_id";
      const { data: relations, error } = await supabase.from("follows").select(`${related},created_at`).eq(column, userId).order("created_at", { ascending: false }).limit(200);
      if (error) throw error;
      const ids = ((relations ?? []) as unknown as Record<string, string>[]).map((row) => row[related]).filter((id): id is string => !!id);
      if (!ids.length) return [];
      const { data, error: profilesError } = await supabase.from("profiles").select(PROFILE_COLS).in("id", ids);
      if (profilesError) throw profilesError;
      const people = new Map((data ?? []).map((profile) => [profile.id, toProfile(profile)]));
      return ids.map((id) => people.get(id)).filter((profile): profile is Profile => !!profile);
    },
  });
}

export const compact = (n: number) => Intl.NumberFormat(undefined, { notation: "compact" }).format(n);
export function timeAgo(iso: string, lang: string) {
  return relativeDate(iso, lang);
}

export type ModalityItem = { slug: string; name: string; short: string; topic: string; members: number; hue: number; logoPath: string | null };
export function useModalities() {
  return useQuery({
    queryKey: ["modalities"], staleTime: 10 * 60_000,
    queryFn: async (): Promise<ModalityItem[]> => {
      const { data, error } = await supabase.from("modalities").select("slug, name, short, topic, members_count, hue, logo_path").order("sort_order");
      if (error) throw error;
      return (data ?? []).map((m) => ({ slug: m.slug, name: m.name, short: m.short, topic: m.topic, members: m.members_count, hue: m.hue, logoPath: m.logo_path }));
    },
  });
}

export function useMyModalityMemberships() {
  return useQuery({
    queryKey: ["modality-memberships"],
    queryFn: async (): Promise<string[]> => {
      const uid = await currentUserId();
      if (!uid) return [];
      const { data, error } = await supabase.from("modality_members").select("modality_slug").eq("user_id", uid);
      if (error) throw error;
      return (data ?? []).map((row) => row.modality_slug);
    },
  });
}

export function useToggleModalityMembership() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ slug, on }: { slug: string; on: boolean }) => {
      const uid = await currentUserId();
      if (!uid) throw new Error("auth");
      const table = supabase.from("modality_members");
      const { error } = on
        ? await table.insert({ modality_slug: slug, user_id: uid })
        : await table.delete().eq("modality_slug", slug).eq("user_id", uid);
      if (error && error.code !== "23505") throw error;
    },
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: ["modality-memberships"] });
      void qc.invalidateQueries({ queryKey: ["modalities"] });
    },
  });
}

const PROFILE_COLS = `id, username, display_name, bio, avatar_url, cover_url, favorite_modality, followers_count, following_count, is_private, is_verified, ${BADGE_SELECT}`;

/** Real search across profiles, hashtags and post text. */
export function useSearch(term: string) {
  const q = term.trim().replace(/^[#@]/, "").replace(/[%_,()]/g, "").slice(0, 60);
  return useQuery({
    queryKey: ["search", q], enabled: q.length > 0, staleTime: 30_000,
    queryFn: async () => {
      const [people, tags, posts] = await Promise.all([
        supabase.from("profiles").select(PROFILE_COLS).or(`username.ilike.%${q}%,display_name.ilike.%${q}%`).limit(10),
        supabase.from("hashtags").select("tag, posts_count").ilike("tag", `%${q}%`).order("posts_count", { ascending: false }).limit(12),
        supabase.from("posts").select(POST_SELECT).ilike("body", `%${q}%`).order("created_at", { ascending: false }).limit(PAGE_SIZE),
      ]);
      if (posts.error) throw posts.error;
      return { people: (people.data ?? []).map(toProfile), tags: tags.data ?? [], posts: await hydrate(posts.data ?? []) };
    },
  });
}

export function useTrending() {
  return useQuery({
    queryKey: ["trending"], staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.from("hashtags").select("tag, posts_count").gt("posts_count", 0).order("posts_count", { ascending: false }).limit(8);
      if (error) throw error;
      return data ?? [];
    },
  });
}

export type NotificationItem = { id: string; type: string; createdAt: string; read: boolean; postId: string | null; actor: Profile | null };
export function useNotifications() {
  return useQuery({
    queryKey: ["notifications"],
    queryFn: async (): Promise<NotificationItem[]> => {
      const uid = await currentUserId();
      if (!uid) return [];
      const { data, error } = await supabase.from("notifications").select("id, type, created_at, read_at, post_id, actor_id").eq("user_id", uid).order("created_at", { ascending: false }).limit(50);
      if (error) throw error;
      const ids = [...new Set((data ?? []).map((n) => n.actor_id).filter(Boolean))] as string[];
      const { data: actors } = ids.length ? await supabase.from("profiles").select(PROFILE_COLS).in("id", ids) : { data: [] };
      const map = new Map((actors ?? []).map((a) => [a.id, toProfile(a)]));
      return (data ?? []).map((n) => ({ id: n.id, type: n.type, createdAt: n.created_at, read: !!n.read_at, postId: n.post_id, actor: n.actor_id ? map.get(n.actor_id) ?? null : null }));
    },
  });
}
export function useMarkRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id?: string) => {
      const uid = await currentUserId();
      if (!uid) return;
      let q = supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("user_id", uid).is("read_at", null);
      if (id) q = q.eq("id", id);
      const { error } = await q;
      if (error) throw error;
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { display_name: string; bio: string; favorite_modality: string | null }) => {
      const uid = await currentUserId();
      if (!uid) throw new Error("auth");
      const { error } = await supabase.from("profiles").update(v).eq("id", uid);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["profile"] }),
  });
}
export function usePostById(id: string) {
  return useQuery({ queryKey: ["post", id], queryFn: async () => {
    const { data, error } = await supabase.from("posts").select(POST_SELECT).eq("id", id).maybeSingle();
    if (error) throw error;
    return data ? (await hydrate([data]))[0] ?? null : null;
  } });
}
