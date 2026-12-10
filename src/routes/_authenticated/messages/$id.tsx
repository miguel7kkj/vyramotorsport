import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Send, RefreshCw, UserX } from "lucide-react";
import { useTranslation } from "react-i18next";
import { PageHeader } from "@/components/vyra/AppShell";
import { GlassButton } from "@/components/glass/GlassButton";
import { glassToast } from "@/components/glass/GlassToast";
import { useConversation, useMessages, useReadConversation, useSendMessage, useCanSendMessage } from "@/lib/messages";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { useBlock } from "@/lib/account";

export const Route = createFileRoute("/_authenticated/messages/$id")({
  head: () => ({ meta: [{ title: "Conversa privada · VYRA Social" }, { name: "description", content: "Conversa privada protegida na VYRA Social." }, { property: "og:title", content: "Conversa privada · VYRA Social" }, { property: "og:description", content: "Mensagens exclusivas para os participantes." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Conversation,
});
function Conversation() {
  const { id } = Route.useParams();
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const peer = useConversation(id);
  const query = useMessages(id);
  const send = useSendMessage(id);
  const canSend = useCanSendMessage(id);
  const block = useBlock();
  const read = useReadConversation(id);
  const [body, setBody] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const newest = query.data?.pages[0]?.[0]?.id;
  const markRead = read.mutate;
  useEffect(() => { if (query.data && !peer.isError) markRead(); }, [newest, peer.isError, markRead, id]);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [newest]);
  const items = query.data?.pages.flat().reverse() ?? [];
  return <>
    <PageHeader title={<span className="flex min-w-0 items-center gap-2"><Link to="/messages" aria-label={t("common.back")}><ArrowLeft className="size-5" /></Link><span className="truncate">{peer.data?.display_name ?? t("nav.messages")}</span></span>} right={<div className="flex"><GlassButton size="icon" variant="ghost" aria-label={t("accountUi.block")} disabled={!peer.data || block.isPending} onClick={() => { if (peer.data && window.confirm(t("accountUi.block"))) block.mutate({ target: peer.data.id, blocked: true }, { onSuccess: () => glassToast(t("accountUi.blocked")), onError: () => glassToast(t("accountUi.failed")) }); }}><UserX className="size-5" /></GlassButton><GlassButton size="icon" variant="ghost" aria-label={t("messages.refresh")} onClick={() => { void query.refetch(); void canSend.refetch(); }} disabled={query.isFetching}><RefreshCw className="size-5" /></GlassButton></div>} />
    <div className="px-4 pt-3" data-no-swipe>
      {(peer.isError || query.isError) ? <p role="alert" className="py-12 text-center text-muted-foreground">{t("messages.unavailable")}</p> : <>
        {query.hasNextPage && <div className="mb-4 text-center"><GlassButton size="sm" disabled={query.isFetchingNextPage} onClick={() => { void query.fetchNextPage(); }}>{t("messages.older")}</GlassButton></div>}
        {query.isPending && <div className="skeleton h-24 rounded-2xl" />}
        {!query.isPending && !items.length && <p className="py-12 text-center text-muted-foreground">{t("messages.noMessages")}</p>}
        <ol className="space-y-3">{items.map((m) => <li key={m.id} className={cn("flex", m.sender_id === user?.id ? "justify-end" : "justify-start")}><div className={cn("max-w-[85%] rounded-2xl px-4 py-2.5", m.sender_id === user?.id ? "bg-primary text-primary-foreground" : "bg-muted text-foreground")}><p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere] text-sm">{m.body}</p>{m.shared_post_id && <Link to="/post/$id" params={{ id: m.shared_post_id }} className="mt-2 block text-sm underline">{t("accountUi.viewPost")}</Link>}<time dateTime={m.created_at} className="mt-1 block text-right text-[10px] opacity-75">{new Intl.DateTimeFormat(i18n.language, { dateStyle: "short", timeStyle: "short" }).format(new Date(m.created_at))}</time></div></li>)}</ol>
        <div ref={end} />
        <form className="glass sticky bottom-24 mt-6 flex items-end gap-2 rounded-3xl p-2 md:bottom-4" onSubmit={(e) => { e.preventDefault(); if (!body.trim() || send.isPending) return; send.mutate(body, { onSuccess: () => setBody(""), onError: () => glassToast(t("messages.failed")) }); }}>
          <textarea aria-label={t("messages.write")} placeholder={t("messages.write")} value={body} maxLength={4000} onChange={(e) => setBody(e.target.value)} disabled={send.isPending || canSend.data !== true} rows={2} className="max-h-40 min-w-0 flex-1 resize-y bg-transparent px-3 py-2 text-sm outline-none" />
          <GlassButton type="submit" variant="primary" size="icon" aria-label={t("messages.send")} disabled={!body.trim() || send.isPending || !peer.data || canSend.data !== true}><Send className="size-4" /></GlassButton>
        </form>
        {canSend.data === false && <p className="mt-3 text-sm text-muted-foreground">{t("messages.restricted")}</p>}
      </>}
    </div>
  </>;
}