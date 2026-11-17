import { createFileRoute } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Heart, MessageCircle, AtSign, UserPlus, Repeat2, Mail, CheckCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { PageHeader } from "@/components/vyra/AppShell";
import { Avatar } from "@/components/vyra/Avatar";
import { GlassButton } from "@/components/glass/GlassButton";
import { glassToast } from "@/components/glass/GlassToast";
import { timeAgo, useMarkRead, useNotifications } from "@/lib/social";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/notifications")({
  head: () => ({ meta: [
    { title: "Notificações · VYRA Social" },
    { name: "description", content: "Curtidas, comentários, menções e novos seguidores." },
    { property: "og:title", content: "Notificações · VYRA Social" },
    { property: "og:description", content: "Suas notificações na VYRA Social." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Notifications,
});

const icons = { liked: Heart, commented: MessageCircle, mentioned: AtSign, followed: UserPlus, reposted: Repeat2, messaged: Mail };
function Notifications() {
  const { t, i18n } = useTranslation();
  const query = useNotifications();
  const markRead = useMarkRead();
  const items = query.data ?? [];
  const unread = items.filter((item) => !item.read).length;
  return (
    <>
      <PageHeader title={t("notif.title")} right={unread > 0 && <GlassButton size="sm" variant="ghost" disabled={markRead.isPending} onClick={() => markRead.mutate(undefined, { onError: (error) => glassToast(error.message) })}><CheckCheck className="size-4" />{t("notif.markAll")}</GlassButton>} />
      {query.isPending ? <div className="space-y-2 px-4 pt-2">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-16 rounded-2xl" />)}</div> : (
        <ul className="space-y-2 px-4 pt-2">
          {items.map((n, i) => {
            const actor = n.actor ?? { name: "VYRA", hue: 27 };
            const Icon = icons[n.type as keyof typeof icons] ?? AtSign;
            return (
              <motion.li key={n.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <button onClick={() => { if (!n.read) markRead.mutate(n.id, { onError: (error) => glassToast(error.message) }); }} className={cn("flex w-full items-center gap-3 rounded-2xl border border-border p-3 text-left transition-colors", !n.read ? "bg-card" : "bg-transparent")}>
                  <span className="relative"><Avatar user={actor} size={40} /><span className="absolute -bottom-1 -right-1 grid size-5 place-items-center rounded-full bg-primary text-primary-foreground ring-2 ring-background"><Icon className="size-3" /></span></span>
                  <span className="min-w-0 flex-1 text-sm"><b>{actor.name}</b> {t(`notif.${n.type}`)}<span className="block text-xs text-muted-foreground">{timeAgo(n.createdAt, i18n.language)}</span></span>
                  {!n.read && <span className="size-2.5 rounded-full bg-primary" aria-label={t("notif.unread")} />}
                </button>
              </motion.li>
            );
          })}
          {!items.length && <p className="py-12 text-center text-sm text-muted-foreground">{t("notif.empty")}</p>}
        </ul>
      )}
    </>
  );
}
