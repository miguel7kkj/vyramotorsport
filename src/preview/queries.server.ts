import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { isProfileBadge } from "@/lib/types";
import {
  PAGE_SIZE,
  TERMS_VERSION,
  PRIVACY_VERSION,
  type FeedCommand,
  type PrivateCommand,
  type PreviewRequest,
} from "./contract";
type Client = SupabaseClient<Database>;
type Context = { supabase: Client; userId: string };
// Local typing for the additive migration until the managed generator includes this table.
type PreviewDatabase = Database & {
  public: {
    Tables: {
      preview_terms_acceptances: {
        Row: { user_id: string; terms_version: string; accepted: boolean; accepted_at: string };
        Insert: { terms_version: string; accepted: true };
        Update: never;
        Relationships: [];
      };
    };
  };
};

function canUseDraft() {
  if (import.meta.env.PROD) return false;
  try {
    const backend = new URL(process.env["SUPABASE_URL"] || "");
    return ["localhost", "127.0.0.1", "[::1]"].includes(backend.hostname);
  } catch {
    return false;
  }
}

export async function handlePreview({ supabase, userId }: Context, input: PreviewRequest) {
  const { account, version, command } = input;
  if (account !== userId || version !== TERMS_VERSION) return { kind: "session" } as const;
  if (
    (TERMS_VERSION.startsWith("draft-") || PRIVACY_VERSION.startsWith("draft-")) &&
    !canUseDraft()
  )
    return { kind: "review" } as const;
  const { data: auth, error } = await supabase.auth.getUser();
  if (error || !auth.user || auth.user.id !== userId || auth.user.is_anonymous)
    return { kind: "session" } as const;
  const db = supabase as unknown as SupabaseClient<PreviewDatabase>;
  if (command.op === "accept") {
    if (command.accepted !== true) return { kind: "required" } as const;
    // Postgres supplies the immutable owner and UTC instant. Never overwrite a receipt.
    const write = await db
      .from("preview_terms_acceptances")
      .upsert(
        { terms_version: TERMS_VERSION, accepted: true },
        { onConflict: "user_id,terms_version", ignoreDuplicates: true },
      );
    if (write.error) return { kind: "unavailable" } as const;
  }
  const receipt = await db
    .from("preview_terms_acceptances")
    .select("accepted_at")
    .eq("user_id", userId)
    .eq("terms_version", TERMS_VERSION)
    .eq("accepted", true)
    .maybeSingle();
  if (receipt.error) return { kind: "unavailable" } as const;
  if (!receipt.data?.accepted_at) return { kind: "required" } as const;
  const own = await supabase.from("profiles").select("is_suspended").eq("id", userId).maybeSingle();
  if (own.error || !own.data || own.data.is_suspended) return { kind: "unavailable" } as const;
  if (command.op === "status" || command.op === "accept")
    return { kind: "ready", acceptedAt: new Date(receipt.data.accepted_at).toISOString() } as const;
  return run(supabase, userId, command);
}

async function rows<T>(query: PromiseLike<{ data: T[] | null; error: unknown }>): Promise<T[]> {
  const result = await query;
  if (result.error) throw new Error("Não foi possível carregar esta seção.");
  return result.data ?? [];
}
const memberSlugs = (db: Client, userId: string) =>
  rows(db.from("modality_members").select("modality_slug").eq("user_id", userId));

async function run(db: Client, who: string, action: PrivateCommand) {
  switch (action.op) {
    case "categories": {
      const [categories, members] = await Promise.all([
        rows(
          db.from("modalities").select("slug,name,short,topic,members_count").order("sort_order"),
        ),
        memberSlugs(db, who),
      ]);
      const joined = new Set(members.map((m) => m.modality_slug));
      return {
        kind: "categories",
        items: categories.map((m) => ({ ...m, joined: joined.has(m.slug) })),
      } as const;
    }
    case "feed":
      return feed(db, who, action);
    case "inbox": {
      const own = await rows(
        db
          .from("conversation_members")
          .select("conversation_id,conversations!inner(last_message_at)")
          .eq("user_id", who)
          .order("conversations(last_message_at)", { ascending: false, nullsFirst: false })
          .limit(25),
      );
      const peers = own.length
        ? await rows(
            db
              .from("conversation_members")
              .select("conversation_id,profiles(username,display_name)")
              .neq("user_id", who)
              .in(
                "conversation_id",
                own.map((m) => m.conversation_id),
              ),
          )
        : [];
      const byId = new Map(peers.map((p) => [p.conversation_id, p.profiles]));
      return {
        kind: "inbox",
        items: own.map((m) => ({
          id: m.conversation_id,
          peer: byId.get(m.conversation_id) ?? null,
          at: m.conversations.last_message_at,
        })),
      } as const;
    }
    case "publish": {
      const result = await db
        .from("posts")
        .insert({ author_id: who, body: action.body, modality_slug: action.category ?? null });
      if (result.error) throw new Error("Não foi possível publicar.");
      break;
    }
    case "membership": {
      const table = db.from("modality_members");
      const result = action.active
        ? await table.insert({ user_id: who, modality_slug: action.category })
        : await table.delete().eq("user_id", who).eq("modality_slug", action.category);
      if (result.error && !(action.active && result.error.code === "23505"))
        throw new Error("Não foi possível atualizar a comunidade.");
      break;
    }
    case "react": {
      const table = db.from(action.kind);
      const result = action.active
        ? await table.insert({ user_id: who, post_id: action.post })
        : await table.delete().eq("user_id", who).eq("post_id", action.post);
      if (result.error && !(action.active && result.error.code === "23505"))
        throw new Error("Não foi possível atualizar a publicação.");
      break;
    }
  }
  return { kind: "done" } as const;
}

async function feed(db: Client, who: string, options: FeedCommand) {
  let q = db
    .from("posts")
    .select(
      `
  id,body,modality_slug,created_at,likes_count,comments_count,
  author:profiles!posts_author_id_fkey!inner(username,display_name,is_verified,badges:profile_badges!user_id(badge)),
  post_media(path,kind,position)
 `,
    )
    .eq("is_hidden", false)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(PAGE_SIZE + 1);
  if (options.cursor) {
    const { at, id } = options.cursor;
    q = q.or(`created_at.lt.${at},and(created_at.eq.${at},id.lt.${id})`);
  }
  if (options.category) q = q.eq("modality_slug", options.category);
  if (options.search) q = q.ilike("body", "%" + options.search.replace(/[\\%_]/g, "\\$&") + "%");
  if (options.scope === "mine") q = q.eq("author_id", who);
  if (options.scope === "following") {
    const following = await rows(db.from("follows").select("following_id").eq("follower_id", who));
    q = q.in("author_id", [who, ...following.map((r) => r.following_id)]);
  }
  if (options.scope === "communities") {
    const joined = await memberSlugs(db, who);
    if (!joined.length) return { kind: "feed", items: [], next: null } as const;
    q = q.in(
      "modality_slug",
      joined.map((r) => r.modality_slug),
    );
  }
  if (options.scope === "saved") {
    const saved = await rows(db.from("bookmarks").select("post_id").eq("user_id", who));
    if (!saved.length) return { kind: "feed", items: [], next: null } as const;
    q = q.in(
      "id",
      saved.map((r) => r.post_id),
    );
  }
  const page = await rows(q);
  const posts = page.slice(0, PAGE_SIZE);
  const ids = posts.map((p) => p.id);
  const paths = posts.flatMap((p) => p.post_media.map((m) => m.path));
  const [likes, saved, links] = await Promise.all([
    ids.length
      ? rows(db.from("likes").select("post_id").eq("user_id", who).in("post_id", ids))
      : [],
    ids.length
      ? rows(db.from("bookmarks").select("post_id").eq("user_id", who).in("post_id", ids))
      : [],
    paths.length ? db.storage.from("post-media").createSignedUrls(paths, 600) : null,
  ]);
  const urls = new Map(links?.data?.map((m) => [m.path, m.signedUrl]));
  const last = posts.at(-1);
  return {
    kind: "feed",
    items: posts.map(({ author, post_media, ...post }) => ({
      ...post,
      author: { ...author, badges: author.badges.map((b) => b.badge).filter(isProfileBadge) },
      media: post_media
        .sort((a, b) => a.position - b.position)
        .map((m) => ({ kind: m.kind, url: urls.get(m.path) ?? null })),
      liked: likes.some((l) => l.post_id === post.id),
      saved: saved.some((s) => s.post_id === post.id),
    })),
    next: page.length > PAGE_SIZE && last ? { at: last.created_at, id: last.id } : null,
  } as const;
}
