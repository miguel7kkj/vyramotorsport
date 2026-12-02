import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "motion/react";
import { Bell, Settings, Mail } from "lucide-react";
import { useTranslation } from "react-i18next";
import { PageHeader } from "@/components/vyra/AppShell";
import { VyraLogo } from "@/components/vyra/VyraLogo";
import { FeedList } from "@/components/vyra/FeedList";
import { PostCard, PostSkeleton } from "@/components/vyra/PostCard";
import { GlassButton } from "@/components/glass/GlassButton";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/paddock")({
  head: () => ({ meta: [
    { title: "Paddock · VYRA Social" },
    { name: "description", content: "Seu feed do automobilismo: F1, NASCAR, Endurance, Kart e mais." },
    { property: "og:title", content: "Paddock · VYRA Social" },
    { property: "og:description", content: "Seu feed do automobilismo na VYRA Social." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Paddock,
});

function Paddock() {
  const { t } = useTranslation();
  const unread = 0;
  const [tab, setTab] = useState<"forYou" | "following">("forYou");
  return (
    <>
      <PageHeader title={<VyraLogo />} right={<>
        <Link to="/messages" aria-label={t("nav.messages")} className="grid size-10 place-items-center rounded-full hover:bg-accent"><Mail className="size-5" /></Link>
        <Link to="/notifications" aria-label={t("nav.notifications")}><GlassButton size="icon" variant="ghost" className="relative" tabIndex={-1}><Bell className="size-5" />{unread > 0 && <span className="absolute right-2 top-2 size-2 rounded-full bg-primary" />}</GlassButton></Link>
        <Link to="/settings" aria-label={t("nav.settings")}><GlassButton size="icon" variant="ghost" tabIndex={-1}><Settings className="size-5" /></GlassButton></Link>
      </>}>
        <div className="mt-1 flex rounded-full bg-muted/60 p-1" role="tablist">
          {(["forYou", "following"] as const).map((k) => (
            <button key={k} role="tab" aria-selected={tab === k} onClick={() => { setTab(k); }} className={cn("relative h-9 flex-1 rounded-full text-sm font-medium transition-colors", tab === k ? "text-foreground" : "text-muted-foreground")}>
              {tab === k && <motion.span layoutId="feed-tab" className="absolute inset-0 rounded-full bg-card shadow-sm" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
              <span className="relative">{t(`feed.${k}`)}</span>
            </button>
          ))}
        </div>
      </PageHeader>
      <div className="space-y-3 px-4 pt-2">
        <FeedList kind={{ type: tab }} />
      </div>
    </>
  );
}
