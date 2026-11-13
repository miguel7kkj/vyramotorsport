import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "motion/react";
import { Bell, Settings } from "lucide-react";
import { useTranslation } from "react-i18next";
import { PageHeader } from "@/components/vyra/AppShell";
import { VyraLogo } from "@/components/vyra/VyraLogo";
import { PostCard, PostSkeleton } from "@/components/vyra/PostCard";
import { GlassButton } from "@/components/glass/GlassButton";
import { posts } from "@/data/demo";
import { useDemo } from "@/lib/demo-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/paddock")({
  head: () => ({ meta: [
    { title: "Paddock · VYRA Social" },
    { name: "description", content: "Seu feed do automobilismo: F1, NASCAR, Endurance, Kart e mais." },
    { property: "og:title", content: "Paddock · VYRA Social" },
    { property: "og:description", content: "Seu feed do automobilismo na VYRA Social." },
  ] }),
  component: Paddock,
});

function Paddock() {
  const { t } = useTranslation();
  const { unread } = useDemo();
  const [tab, setTab] = useState<"forYou" | "following">("forYou");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const list = (tab === "forYou" ? posts : posts.filter((p) => p.following));
  const shown = list.slice(0, page * 3);
  return (
    <>
      <PageHeader title={<VyraLogo />} right={<>
        <Link to="/notifications" aria-label={t("nav.notifications")}><GlassButton size="icon" variant="ghost" className="relative" tabIndex={-1}><Bell className="size-5" />{unread > 0 && <span className="absolute right-2 top-2 size-2 rounded-full bg-primary" />}</GlassButton></Link>
        <Link to="/settings" aria-label={t("nav.settings")}><GlassButton size="icon" variant="ghost" tabIndex={-1}><Settings className="size-5" /></GlassButton></Link>
      </>}>
        <div className="mt-1 flex rounded-full bg-muted/60 p-1" role="tablist">
          {(["forYou", "following"] as const).map((k) => (
            <button key={k} role="tab" aria-selected={tab === k} onClick={() => { setTab(k); setPage(1); }} className={cn("relative h-9 flex-1 rounded-full text-sm font-medium transition-colors", tab === k ? "text-foreground" : "text-muted-foreground")}>
              {tab === k && <motion.span layoutId="feed-tab" className="absolute inset-0 rounded-full bg-card shadow-sm" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
              <span className="relative">{t(`feed.${k}`)}</span>
            </button>
          ))}
        </div>
      </PageHeader>
      <div className="space-y-3 px-4 pt-2">
        {shown.map((p) => <PostCard key={p.id} post={p} />)}
        {loading && <PostSkeleton />}
        {shown.length < list.length ? (
          <div className="flex justify-center pt-2"><GlassButton onClick={() => { setLoading(true); setTimeout(() => { setPage((n) => n + 1); setLoading(false); }, 600); }}>{t("feed.loadMore")}</GlassButton></div>
        ) : <p className="pt-2 text-center text-sm text-muted-foreground">{t("feed.end")}</p>}
      </div>
    </>
  );
}
