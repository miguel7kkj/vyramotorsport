import { memo, Fragment } from "react";
import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "motion/react";
import { Heart, MessageCircle, Repeat2, Share, Bookmark, MoreHorizontal, Flag, BadgeCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { type DemoPost, userById, compact, ago } from "@/data/demo";
import { useDemo } from "@/lib/demo-store";
import { Avatar } from "./Avatar";
import { ModalityBadge } from "./ModalityBadge";
import { GlassDropdown } from "@/components/glass/GlassDropdown";
import { glassToast } from "@/components/glass/GlassToast";
import { cn } from "@/lib/utils";

/** Renders #hashtags and @mentions as links. Text is rendered as React text nodes (no HTML injection). */
export function RichText({ text }: { text: string }) {
  return (
    <>{text.split(/(\s+)/).map((w, i) => {
      if (/^#\w+/.test(w)) return <Link key={i} to="/explore" search={{ q: w }} className="text-primary hover:underline">{w}</Link>;
      if (/^@[\w.]+/.test(w)) return <Link key={i} to="/u/$username" params={{ username: w.slice(1) }} className="text-primary hover:underline">{w}</Link>;
      return <Fragment key={i}>{w}</Fragment>;
    })}</>
  );
}

function Action({ icon: Icon, label, count, active, onClick, activeClass }: { icon: typeof Heart; label: string; count?: number; active?: boolean; onClick: () => void; activeClass?: string }) {
  return (
    <button onClick={onClick} aria-label={label} aria-pressed={active} className={cn("group flex h-9 items-center gap-1.5 rounded-full px-2 text-sm text-muted-foreground transition-colors hover:text-foreground", active && activeClass)}>
      <motion.span whileTap={{ scale: 0.8 }} className="grid size-5 place-items-center"><Icon className="size-[19px]" /></motion.span>
      {count !== undefined && <span className="tabular-nums">{compact(count)}</span>}
    </button>
  );
}

export const PostCard = memo(function PostCard({ post }: { post: DemoPost }) {
  const { t } = useTranslation();
  const { liked, saved, toggleLike, toggleSave } = useDemo();
  const u = userById(post.authorId);
  const isLiked = liked.has(post.id);
  const isSaved = saved.has(post.id);
  return (
    <article className="rounded-3xl border border-border bg-card p-4 text-card-foreground">
      <header className="flex items-start gap-3">
        <Link to="/u/$username" params={{ username: u.username }}><Avatar user={u} /></Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <Link to="/u/$username" params={{ username: u.username }} className="truncate font-semibold hover:underline">{u.name}</Link>
            {u.verified && <BadgeCheck className="size-4 shrink-0 text-primary" aria-label="verificado" />}
          </div>
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground"><span className="truncate">@{u.username}</span>·<time>{ago(post.minutesAgo)}</time><ModalityBadge slug={post.modality} /></div>
        </div>
        <GlassDropdown trigger={<button aria-label="Mais opções" className="grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-accent"><MoreHorizontal className="size-5" /></button>}
          items={[{ label: t("post.report"), icon: Flag, destructive: true, onSelect: () => glassToast(t("post.reported")) }]} />
      </header>
      <p className="mt-3 whitespace-pre-wrap text-[15px] leading-relaxed"><RichText text={post.text} /></p>
      {post.image && (
        <div className="mt-3 overflow-hidden rounded-2xl border border-border bg-muted" data-no-swipe>
          <img src={post.image} alt="" loading="lazy" decoding="async" width={1280} height={960} className="aspect-[4/3] w-full object-cover" />
        </div>
      )}
      <footer className="mt-2 -ml-2 flex items-center justify-between">
        <button onClick={() => toggleLike(post.id)} aria-label={t("post.like")} aria-pressed={isLiked} className={cn("flex h-9 items-center gap-1.5 rounded-full px-2 text-sm transition-colors", isLiked ? "text-like" : "text-muted-foreground hover:text-like")}>
          <span className="relative grid size-5 place-items-center">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span key={String(isLiked)} initial={{ scale: 0.4 }} animate={{ scale: [0.4, 1.3, 1] }} transition={{ duration: 0.35 }} className="absolute">
                <Heart className="size-[19px]" fill={isLiked ? "currentColor" : "none"} />
              </motion.span>
            </AnimatePresence>
          </span>
          <span className="tabular-nums">{compact(post.likes + (isLiked ? 1 : 0))}</span>
        </button>
        <Action icon={MessageCircle} label={t("post.comment")} count={post.comments} onClick={() => glassToast(t("settings.soon"))} />
        <Action icon={Repeat2} label={t("post.repost")} count={post.reposts} onClick={() => glassToast(t("post.reposted"))} activeClass="text-success" />
        <Action icon={Bookmark} label={t("post.save")} active={isSaved} activeClass="text-primary" onClick={() => glassToast(toggleSave(post.id) ? t("post.saved") : t("post.unsaved"), "save")} />
        <Action icon={Share} label={t("post.share")} onClick={() => { void navigator.clipboard?.writeText(`${location.origin}/?post=${post.id}`); glassToast(t("post.copied")); }} />
      </footer>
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
