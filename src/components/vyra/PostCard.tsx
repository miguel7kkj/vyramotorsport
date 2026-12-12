import { memo, Fragment, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Heart, MessageCircle, Repeat2, Share, Bookmark, MoreHorizontal, Flag, Trash2, Eye, Mail, UserX, Link as LinkIcon, BadgeCheck, Languages } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Avatar } from "./Avatar";
import { ModalityBadge } from "./ModalityBadge";
import { CommentsSheet } from "./CommentsSheet";
import { GlassDropdown } from "@/components/glass/GlassDropdown";
import { glassToast } from "@/components/glass/GlassToast";
import { useAuth } from "@/lib/auth";
import { compact, timeAgo, trackView, useDeletePost, useToggle } from "@/lib/social";
import type { SocialPost } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useBlock } from "@/lib/account";
import { ReportDialog, SharePostDialog } from "./PostDialogs";
import { GlassButton } from "@/components/glass/GlassButton";
import { VideoPlayer } from "./VideoPlayer";
import { translationLanguage, useTranslatePost } from "@/lib/translation";

/** Renders #hashtags and @mentions as links. Text is rendered as React text nodes (no HTML injection). */
export function RichText({ text }: { text: string }) {
  return (
    <>{text.split(/(\s+)/).map((w, i) => {
      if (/^#\w+/.test(w)) return <Link key={i} to="/explore" search={{ q: w }} className="text-primary hover:underline">{w}</Link>;
      if (/^@[\w.]+/.test(w)) return <Link key={i} to="/u/$username" params={{ username: w.slice(1).replace(/[.]+$/, "") }} className="text-primary hover:underline">{w}</Link>;
      return <Fragment key={i}>{w}</Fragment>;
    })}</>
  );
}

function Action({ icon: Icon, label, count, active, onClick, activeClass }: { icon: typeof Heart; label: string; count?: number; active?: boolean; onClick: () => void; activeClass?: string }) {
  return (
    <button onClick={onClick} aria-label={label} aria-pressed={active} className={cn("group flex h-9 items-center gap-1.5 rounded-full px-2 text-sm text-muted-foreground transition-colors hover:text-foreground", active && activeClass)}>
      <span className="grid size-5 place-items-center"><Icon className="size-[19px]" fill={active && Icon === Bookmark ? "currentColor" : "none"} /></span>
      {count !== undefined && <span className="tabular-nums">{compact(count)}</span>}
    </button>
  );
}

function Media({ post }: { post: SocialPost }) {
  const { t } = useTranslation();
  if (!post.media.length) return null;
  const many = post.media.length > 1;
  return (
    <div className={cn("mt-3 grid gap-1 overflow-hidden rounded-2xl border border-border bg-muted", many && "grid-cols-2")} data-no-swipe>
      {post.media.map((m) => m.kind === "video"
        ? <VideoPlayer key={m.id} src={m.url} label={post.text || t("player.video")} compact={many} />
        : <img key={m.id} src={m.url} alt="" loading="lazy" decoding="async" className={cn("w-full object-cover", many ? "aspect-square" : "max-h-[70vh]")} />)}
    </div>
  );
}

export const PostCard = memo(function PostCard({ post }: { post: SocialPost }) {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const like = useToggle("like"), save = useToggle("save"), repost = useToggle("repost");
  const del = useDeletePost();
  const [comments, setComments] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const block = useBlock();
  const translation = useTranslatePost();
  const [translated, setTranslated] = useState<{ text: string; language: string } | null>(null);
  const [showOriginal, setShowOriginal] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const u = post.author;
  const mine = user?.id === u.id;
  useEffect(() => {
    const el = ref.current;
    if (!el || mine) return;
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { void trackView(post.id); io.disconnect(); } }, { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, [post.id, mine]);
  const fail = (e: Error) => glassToast(e.message);
  return (
    <article ref={ref} className="rounded-3xl border border-border bg-card p-4 text-card-foreground">
      <header className="flex items-start gap-3">
        <Link to="/u/$username" params={{ username: u.username }}><Avatar user={u} /></Link>
        <div className="min-w-0 flex-1">
          <Link to="/u/$username" params={{ username: u.username }} className="flex items-center gap-1 font-semibold hover:underline"><span className="truncate">{u.name}</span>{u.verified && <BadgeCheck aria-label={t("profile.verified")} className="size-4 shrink-0 text-primary" />}</Link>
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground"><span className="truncate">@{u.username}</span>·<time dateTime={post.createdAt}>{timeAgo(post.createdAt, i18n.language)}</time>{post.modality && <ModalityBadge slug={post.modality} />}</div>
        </div>
        <GlassDropdown trigger={<button aria-label={t("post.more")} className="grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-accent"><MoreHorizontal className="size-5" /></button>}
          items={[
            ...(post.text ? [{ label: translation.isPending ? t("post.translating") : t("post.translate"), icon: Languages, onSelect: () => { if (!translation.isPending) translation.mutate({ postId: post.id, language: translationLanguage(i18n.language) }, { onSuccess: (result) => { setTranslated(result); setShowOriginal(false); }, onError: () => glassToast(t("post.translationFailed")) }); } }] : []),
            ...(mine
              ? [{ label: t("post.delete"), icon: Trash2, destructive: true, onSelect: () => del.mutate(post.id, { onSuccess: () => glassToast(t("post.deleted")), onError: fail }) }]
              : [{ label: t("post.report"), icon: Flag, destructive: true, onSelect: () => setReportOpen(true) }, { label: t("accountUi.block"), icon: UserX, destructive: true, onSelect: () => { if (window.confirm(t("accountUi.block"))) block.mutate({ target: u.id, blocked: true }, { onSuccess: () => glassToast(t("accountUi.blocked")), onError: fail }); } }]),
          ]} />
      </header>
      {post.text && <div className="mt-3"><p className="whitespace-pre-wrap break-words text-[15px] leading-relaxed"><RichText text={translated && !showOriginal ? translated.text : post.text} /></p>{translated && <button type="button" className="mt-2 text-xs font-medium text-primary hover:underline" onClick={() => setShowOriginal(!showOriginal)}>{showOriginal ? t("post.viewTranslation") : t("post.original")}</button>}</div>}
      <Media post={post} />
      <footer className="mt-2 -ml-2 flex items-center justify-between">
        <button onClick={() => like.mutate({ post, on: !post.liked }, { onError: fail })} aria-label={t("post.like")} aria-pressed={post.liked} className={cn("flex h-9 items-center gap-1.5 rounded-full px-2 text-sm transition-colors", post.liked ? "text-like" : "text-muted-foreground hover:text-like")}>
          <span className="relative grid size-5 place-items-center"><Heart className="size-[19px]" fill={post.liked ? "currentColor" : "none"} /></span>
          <span className="tabular-nums">{compact(post.likes)}</span>
        </button>
        <Action icon={MessageCircle} label={t("post.comment")} count={post.comments} onClick={() => setComments(true)} />
        <Action icon={Repeat2} label={t("post.repost")} count={post.reposts} active={post.reposted} activeClass="text-success" onClick={() => repost.mutate({ post, on: !post.reposted }, { onSuccess: () => glassToast(post.reposted ? t("post.unreposted") : t("post.reposted")), onError: fail })} />
        <Action icon={Bookmark} label={t("post.save")} active={post.saved} activeClass="text-primary" onClick={() => save.mutate({ post, on: !post.saved }, { onSuccess: () => glassToast(post.saved ? t("post.unsaved") : t("post.saved"), "save"), onError: fail })} />
        <span className="flex items-center gap-1 px-2 text-sm text-muted-foreground" aria-label={t("post.views")}><Eye className="size-4" />{compact(post.views)}</span>
        <GlassDropdown trigger={<GlassButton size="icon" variant="ghost" aria-label={t("post.share")}><Share className="size-[19px]" /></GlassButton>} items={[{ label: t("accountUi.shareMessage"), icon: Mail, onSelect: () => setShareOpen(true) }, { label: t("post.share"), icon: LinkIcon, onSelect: () => { void navigator.clipboard.writeText(`${location.origin}/post/${post.id}`).then(() => glassToast(t("post.copied"))).catch(() => glassToast(t("accountUi.failed"))); } }]} />
      </footer>
      <CommentsSheet post={post} open={comments} onOpenChange={setComments} />
      <ReportDialog post={post} open={reportOpen} onClose={() => setReportOpen(false)} />
      {shareOpen && <SharePostDialog post={post} open={shareOpen} onClose={() => setShareOpen(false)} />}
    </article>
  );
});

export function PostSkeleton() {
  return (
    <div className="rounded-3xl border border-border bg-card p-4">
      <div className="flex gap-3"><div className="skeleton size-11 rounded-full" /><div className="flex-1 space-y-2"><div className="skeleton h-4 w-1/3" /><div className="skeleton h-3 w-1/4" /></div></div>
      <div className="skeleton mt-4 h-4 w-full" /><div className="skeleton mt-2 h-4 w-2/3" /><div className="skeleton mt-3 aspect-[4/3] w-full rounded-2xl" />
    </div>
  );
}
