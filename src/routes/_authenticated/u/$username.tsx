import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { BadgeCheck, Settings, ArrowLeft, Mail } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Avatar, ProfileCover } from "@/components/vyra/Avatar";
import { FeedList } from "@/components/vyra/FeedList";
import { ModalityBadge } from "@/components/vyra/ModalityBadge";
import { GlassButton } from "@/components/glass/GlassButton";
import { GlassModal } from "@/components/glass/GlassModal";
import { glassToast } from "@/components/glass/GlassToast";
import { AccountControls } from "@/components/vyra/AccountControls";
import { useAuth } from "@/lib/auth";
import { compact, useFollow, useFollowList, useIsFollowing, useProfileByUsername } from "@/lib/social";
import { cn } from "@/lib/utils";
import { useStartConversation } from "@/lib/messages";

export const Route = createFileRoute("/_authenticated/u/$username")({
  head: ({ params }) => {
    const name = `@${params.username}`;
    return { meta: [
      { title: `${name} · VYRA Social` },
      { name: "description", content: `Perfil de ${name} na VYRA Social.` },
      { property: "og:title", content: `${name} · VYRA Social` },
      { property: "og:description", content: `Acompanhe as publicações de ${name} na VYRA Social.` },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary" },
    ] };
  },
  component: Profile,
});

type ConnectionTab = "followers" | "following";

function Profile() {
  const { t } = useTranslation();
  const { username } = Route.useParams();
  const { user: authUser } = useAuth();
  const profileQuery = useProfileByUsername(username);
  const user = profileQuery.data;
  const mine = !!user && authUser?.id === user.id;
  const following = useIsFollowing(mine ? undefined : user?.id);
  const follow = useFollow();
  const start = useStartConversation();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"posts" | "media">("posts");
  const [editing, setEditing] = useState(false);
  const [connections, setConnections] = useState<ConnectionTab | null>(null);
  const connectionList = useFollowList(user?.id, connections ?? "followers", !!connections);

  if (profileQuery.isPending) return <div className="p-4"><div className="skeleton h-48 rounded-3xl" /><div className="mt-4 flex gap-3"><div className="skeleton size-20 rounded-full" /><div className="mt-5 flex-1 space-y-3"><div className="skeleton h-6 w-1/2" /><div className="skeleton h-4 w-1/3" /></div></div></div>;
  if (!user) throw notFound();

  return (
    <>
      <div className="relative">
        <div className="relative h-48 overflow-hidden md:mx-4 md:mt-4 md:h-56 md:rounded-3xl">
          <ProfileCover path={user.coverUrl} />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-background/10 via-transparent to-background" />
        </div>
        <div className="absolute inset-x-4 top-[max(env(safe-area-inset-top),12px)] flex justify-between md:top-7">
          <Link to="/paddock" aria-label={t("common.back")}><GlassButton size="icon" tabIndex={-1}><ArrowLeft className="size-5" /></GlassButton></Link>
          {mine && <Link to="/settings" aria-label={t("nav.settings")}><GlassButton size="icon" tabIndex={-1}><Settings className="size-5" /></GlassButton></Link>}
        </div>
      </div>
      <div className="px-4">
        <div className="relative -mt-12 flex items-end justify-between">
          <div className="rounded-full bg-background p-1 shadow-lg"><Avatar user={user} size={88} /></div>
          {!mine && <GlassButton size="icon" aria-label={t("nav.messages")} disabled={start.isPending} onClick={() => start.mutate(user.id, { onSuccess: (id) => { void navigate({ to: "/messages/$id", params: { id } }); }, onError: () => glassToast(t("messages.restricted")) })}><Mail className="size-5" /></GlassButton>}
          <GlassButton variant={mine || following.data ? "outline" : "primary"} size="sm" disabled={follow.isPending} onClick={() => {
            if (mine) { setEditing(true); return; }
            follow.mutate({ targetId: user.id, on: !following.data }, { onError: (error) => glassToast(error.message) });
          }}>{mine ? t("profile.edit") : following.data ? t("profile.following") : t("profile.follow")}</GlassButton>
        </div>
        <h1 className="mt-3 flex items-center gap-1.5 text-2xl font-bold tracking-tight">{user.name}{user.verified && <BadgeCheck aria-label={t("profile.verified")} className="size-5 text-primary" />}</h1>
        <p className="text-muted-foreground">@{user.username}</p>
        <p className="mt-3 text-[15px]">{user.bio}</p>
        <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">{t("profile.favorite")}: <ModalityBadge slug={user.modality} /></div>
        <div className="mt-3 flex gap-5 text-sm">
          <button className="rounded-md hover:underline" onClick={() => setConnections("followers")}><b className="text-foreground">{compact(user.followers)}</b> <span className="text-muted-foreground">{t("profile.followers")}</span></button>
          <button className="rounded-md hover:underline" onClick={() => setConnections("following")}><b className="text-foreground">{compact(user.following)}</b> <span className="text-muted-foreground">{t("profile.following")}</span></button>
        </div>
        <div className="mt-5 flex border-b border-border" role="tablist">
          {(["posts", "media"] as const).map((key) => (
            <button key={key} role="tab" aria-selected={tab === key} onClick={() => setTab(key)} className={cn("relative flex-1 py-3 text-sm font-medium", tab === key ? "text-foreground" : "text-muted-foreground")}>
              {t(`profile.${key}`)}{tab === key && <span className="absolute inset-x-8 -bottom-px h-0.5 rounded-full bg-primary" />}
            </button>
          ))}
        </div>
        <div className="space-y-3 pt-3"><FeedList kind={{ type: "author", authorId: user.id, mediaOnly: tab === "media" }} /></div>
      </div>
      <AccountControls panel={editing ? "account" : null} onClose={() => setEditing(false)} />
      <GlassModal open={!!connections} onOpenChange={(open) => { if (!open) setConnections(null); }} title={connections ? t(`profile.${connections}Title`) : ""}>
        <div className="max-h-[60dvh] space-y-1 overflow-y-auto">
          {connectionList.isPending && <div className="space-y-2">{[0, 1, 2].map((item) => <div key={item} className="skeleton h-14 rounded-xl" />)}</div>}
          {connectionList.isError && <p role="alert">{t("accountUi.failed")}</p>}
          {connectionList.data?.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">{t("profile.emptyConnections")}</p>}
          {connectionList.data?.map((person) => <Link key={person.id} to="/u/$username" params={{ username: person.username }} onClick={() => setConnections(null)} className="flex items-center gap-3 rounded-2xl p-2 hover:bg-accent"><Avatar user={person} /><div className="min-w-0"><span className="flex items-center gap-1 font-semibold"><span className="truncate">{person.name}</span>{person.verified && <BadgeCheck className="size-4 shrink-0 text-primary" />}</span><p className="text-sm text-muted-foreground">@{person.username}</p></div></Link>)}
        </div>
      </GlassModal>
    </>
  );
}
