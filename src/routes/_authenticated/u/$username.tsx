import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "motion/react";
import { BadgeCheck, Settings, ArrowLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Avatar } from "@/components/vyra/Avatar";
import { PostCard } from "@/components/vyra/PostCard";
import { ModalityBadge } from "@/components/vyra/ModalityBadge";
import { GlassButton } from "@/components/glass/GlassButton";
import { glassToast } from "@/components/glass/GlassToast";
import { userByName, posts, compact, coverImage, me } from "@/data/demo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/u/$username")({
  loader: ({ params }) => { const u = userByName(params.username); if (!u) throw notFound(); return { user: u }; },
  head: ({ loaderData }) => {
    const n = loaderData ? `${loaderData.user.name} (@${loaderData.user.username})` : "Perfil";
    const d = loaderData?.user.bio ?? "Perfil na VYRA Social.";
    return { meta: [{ title: `${n} · VYRA Social` }, { name: "description", content: d }, { property: "og:title", content: n }, { property: "og:description", content: d }, { property: "og:type", content: "profile" }] };
  },
  component: Profile,
});

function Profile() {
  const { t } = useTranslation();
  const { user } = Route.useLoaderData();
  const [tab, setTab] = useState<"posts" | "media">("posts");
  const mine = user.id === me.id;
  const list = posts.filter((p) => p.authorId === user.id && (tab === "posts" || p.image));
  return (
    <>
      <div className="relative">
        <div className="relative h-48 overflow-hidden md:mx-4 md:mt-4 md:h-56 md:rounded-3xl">
          <img src={coverImage} alt="" width={1600} height={608} className="size-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/10 via-transparent to-background" />
        </div>
        <div className="absolute inset-x-4 top-[max(env(safe-area-inset-top),12px)] flex justify-between md:top-7">
          <Link to="/" aria-label={t("common.back")}><GlassButton size="icon" tabIndex={-1}><ArrowLeft className="size-5" /></GlassButton></Link>
          {mine && <Link to="/settings" aria-label={t("nav.settings")}><GlassButton size="icon" tabIndex={-1}><Settings className="size-5" /></GlassButton></Link>}
        </div>
      </div>
      <div className="px-4">
        <div className="relative -mt-12 flex items-end justify-between">
          <div className="rounded-full bg-background p-1 shadow-lg"><Avatar user={user} size={88} /></div>
          <GlassButton variant={mine ? "outline" : "primary"} size="sm" onClick={() => glassToast(t("settings.soon"))}>{mine ? t("profile.edit") : t("profile.follow")}</GlassButton>
        </div>
        <h1 className="mt-3 flex items-center gap-1.5 text-2xl font-bold tracking-tight">{user.name}{user.verified && <BadgeCheck className="size-5 text-primary" />}</h1>
        <p className="text-muted-foreground">@{user.username}</p>
        <p className="mt-3 text-[15px]">{user.bio}</p>
        <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">{t("profile.favorite")}: <ModalityBadge slug={user.modality} /></div>
        <div className="mt-3 flex gap-5 text-sm"><span><b className="text-foreground">{compact(user.followers)}</b> <span className="text-muted-foreground">{t("profile.followers")}</span></span><span><b>{compact(user.following)}</b> <span className="text-muted-foreground">{t("profile.following")}</span></span></div>
        <div className="mt-5 flex border-b border-border" role="tablist">
          {(["posts", "media"] as const).map((k) => (
            <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={cn("relative flex-1 py-3 text-sm font-medium", tab === k ? "text-foreground" : "text-muted-foreground")}>
              {t(`profile.${k}`)}{tab === k && <motion.span layoutId="profile-tab" className="absolute inset-x-8 -bottom-px h-0.5 rounded-full bg-primary" />}
            </button>
          ))}
        </div>
        <div className="space-y-3 pt-3">{list.length ? list.map((p) => <PostCard key={p.id} post={p} />) : <p className="py-10 text-center text-muted-foreground">—</p>}</div>
      </div>
    </>
  );
}
