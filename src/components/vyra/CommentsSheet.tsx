import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { LoaderCircle, Send } from "lucide-react";
import { useTranslation } from "react-i18next";
import { GlassSheet } from "@/components/glass/GlassModal";
import { GlassButton } from "@/components/glass/GlassButton";
import { glassToast } from "@/components/glass/GlassToast";
import { Avatar } from "./Avatar";
import { RichText } from "./PostCard";
import { useAddComment, useComments, timeAgo } from "@/lib/social";
import type { SocialPost } from "@/lib/types";

export function CommentsSheet({ post, open, onOpenChange }: { post: SocialPost; open: boolean; onOpenChange: (o: boolean) => void }) {
  const { t, i18n } = useTranslation();
  const { data, isLoading } = useComments(post.id, open);
  const add = useAddComment(post);
  const [body, setBody] = useState("");
  const [replyTo, setReplyTo] = useState<{ id: string; username: string } | null>(null);
  const roots = (data ?? []).filter((c) => !c.parentId);
  const replies = (id: string) => (data ?? []).filter((c) => c.parentId === id);
  const submit = () => {
    if (!body.trim()) return;
    add.mutate({ body: body.slice(0, 500), parentId: replyTo?.id ?? null }, { onSuccess: () => { setBody(""); setReplyTo(null); }, onError: (e) => glassToast(e.message) });
  };
  const Item = ({ c, nested }: { c: NonNullable<typeof data>[number]; nested?: boolean }) => (
    <div className={nested ? "ml-11 mt-3 flex gap-2.5" : "flex gap-3"}>
      <Link to="/u/$username" params={{ username: c.author.username }}><Avatar user={c.author} size={nested ? 28 : 36} /></Link>
      <div className="min-w-0 flex-1">
        <p className="text-sm"><b>{c.author.name}</b> <span className="text-muted-foreground">@{c.author.username} · {timeAgo(c.createdAt, i18n.language)}</span></p>
        <p className="mt-0.5 whitespace-pre-wrap break-words text-[15px]"><RichText text={c.body} /></p>
        {!nested && <button className="mt-1 text-xs font-medium text-muted-foreground hover:text-foreground" onClick={() => { setReplyTo({ id: c.id, username: c.author.username }); setBody(`@${c.author.username} `); }}>{t("post.reply")}</button>}
      </div>
    </div>
  );
  return (
    <GlassSheet open={open} onOpenChange={onOpenChange} title={t("post.comments")}>
      <div className="max-h-[50dvh] space-y-4 overflow-y-auto pr-1">
        {isLoading ? <div className="grid place-items-center py-8"><LoaderCircle className="size-5 animate-spin text-muted-foreground" /></div>
          : roots.length ? roots.map((c) => <div key={c.id}><Item c={c} />{replies(c.id).map((r) => <Item key={r.id} c={r} nested />)}</div>)
          : <p className="py-8 text-center text-sm text-muted-foreground">{t("post.noComments")}</p>}
      </div>
      {replyTo && <p className="mt-3 text-xs text-muted-foreground">{t("post.replyingTo")} @{replyTo.username} · <button className="text-primary" onClick={() => { setReplyTo(null); setBody(""); }}>{t("create.cancel")}</button></p>}
      <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); submit(); }}>
        <input value={body} onChange={(e) => setBody(e.target.value.slice(0, 500))} placeholder={t("post.writeComment")} className="h-12 min-w-0 flex-1 rounded-2xl border border-border bg-muted/60 px-4 text-[16px] outline-none focus:border-primary" />
        <GlassButton type="submit" variant="primary" size="icon" disabled={!body.trim() || add.isPending} aria-label={t("post.comment")}>{add.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <Send className="size-4" />}</GlassButton>
      </form>
    </GlassSheet>
  );
}
