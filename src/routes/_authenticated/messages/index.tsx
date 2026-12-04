import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Mail, RefreshCw } from "lucide-react";
import { useTranslation } from "react-i18next";
import { PageHeader } from "@/components/vyra/AppShell";
import { GlassButton } from "@/components/glass/GlassButton";
import { GlassSearchBar } from "@/components/glass/GlassSearchBar";
import { glassToast } from "@/components/glass/GlassToast";
import { Avatar } from "@/components/vyra/Avatar";
import { useConversations, useStartConversation } from "@/lib/messages";
import { useSearch, timeAgo, hueFor } from "@/lib/social";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/messages/")({
  head: () => ({ meta: [{ title: "Mensagens · VYRA Social" }, { name: "description", content: "Suas conversas privadas com a comunidade VYRA." }, { property: "og:title", content: "Mensagens · VYRA Social" }, { property: "og:description", content: "Converse com pilotos e fãs na VYRA." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Messages,
});
function Messages() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [term, setTerm] = useState("");
  const query = useConversations();
  const search = useSearch(term);
  const start = useStartConversation();
  return <>
    <PageHeader title={t("nav.messages")} right={<GlassButton size="icon" variant="ghost" aria-label={t("messages.refresh")} disabled={query.isFetching} onClick={() => { void query.refetch(); }}><RefreshCw className="size-5" /></GlassButton>}>
      <GlassSearchBar value={term} onChange={setTerm} placeholder={t("messages.search")} />
    </PageHeader>
    <div className="px-4 pt-3">
      {term.trim() ? <div className="divide-y divide-border">{(search.data?.people ?? []).filter((p) => p.id !== user?.id).map((p) => <GlassButton key={p.id} variant="ghost" className="h-auto w-full justify-start rounded-none py-4" disabled={start.isPending} onClick={() => start.mutate(p.id, { onSuccess: (id) => { void navigate({ to: "/messages/$id", params: { id } }); }, onError: () => glassToast(t("messages.restricted")) })}><Avatar user={p} /><span className="min-w-0 text-left"><span className="block truncate font-semibold">{p.name}</span><span className="block truncate text-sm text-muted-foreground">@{p.username}</span></span></GlassButton>)}{!search.isPending && !search.data?.people.length && <p className="py-8 text-center text-muted-foreground">{t("explore.noResults")}</p>}</div> : <>
        {query.isPending && <div className="skeleton h-20 rounded-2xl" />}
        {query.isError && <p role="alert" className="py-8 text-center text-destructive">{t("messages.failed")}</p>}
        <ul className="divide-y divide-border">{query.data?.map((c) => <li key={c.id}><Link to="/messages/$id" params={{ id: c.id }} className="flex items-center gap-3 py-4"><Avatar user={{ name: c.peer?.display_name ?? "VYRA", avatarUrl: c.peer?.avatar_url ?? null, hue: hueFor(c.peer?.id ?? c.id) }} /><div className="min-w-0 flex-1"><div className="flex items-center justify-between gap-2"><b className="truncate">{c.peer?.display_name ?? t("messages.unavailable")}</b>{c.latest && <span className="shrink-0 text-xs text-muted-foreground">{timeAgo(c.latest.created_at, i18n.language)}</span>}</div><p className="truncate text-sm text-muted-foreground">{c.latest?.body ?? t("messages.noMessages")}</p></div>{c.unread > 0 && <span aria-label={t("messages.unread")} className="rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">{c.unread}</span>}</Link></li>)}</ul>
        {query.data?.length === 0 && <div className="py-16 text-center text-muted-foreground"><Mail className="mx-auto mb-4 size-8" /><p>{t("messages.empty")}</p></div>}
      </>}
    </div>
  </>;
}