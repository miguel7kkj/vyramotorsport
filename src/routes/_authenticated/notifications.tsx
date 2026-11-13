import { createFileRoute } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Heart, MessageCircle, AtSign, UserPlus, Repeat2, Mail, CheckCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { PageHeader } from "@/components/vyra/AppShell";
import { Avatar } from "@/components/vyra/Avatar";
import { GlassButton } from "@/components/glass/GlassButton";
import { notifications, userById, ago } from "@/data/demo";
import { useDemo } from "@/lib/demo-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/notifications")({
  head: () => ({ meta: [
    { title: "Notificações · VYRA Social" },
    { name: "description", content: "Curtidas, comentários, menções e novos seguidores." },
    { property: "og:title", content: "Notificações · VYRA Social" },
    { property: "og:description", content: "Suas notificações na VYRA Social." },
  ] }),
  component: Notifications,
});

const icons = { liked: Heart, commented: MessageCircle, mentioned: AtSign, followed: UserPlus, reposted: Repeat2, messaged: Mail };
function Notifications() {
  const { t } = useTranslation();
  const { readIds, markRead, unread } = useDemo();
  return (
    <>
      <PageHeader title={t("notif.title")} right={unread > 0 && <GlassButton size="sm" variant="ghost" onClick={() => markRead()}><CheckCheck className="size-4" />{t("notif.markAll")}</GlassButton>} />
      <ul className="space-y-2 px-4 pt-2">
        {notifications.map((n, i) => {
          const u = userById(n.userId); const Icon = icons[n.type]; const unreadItem = !readIds.has(n.id);
          return (
            <motion.li key={n.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <button onClick={() => markRead(n.id)} className={cn("flex w-full items-center gap-3 rounded-2xl border border-border p-3 text-left transition-colors", unreadItem ? "bg-card" : "bg-transparent")}>
                <span className="relative"><Avatar user={u} size={40} /><span className="absolute -bottom-1 -right-1 grid size-5 place-items-center rounded-full bg-primary text-primary-foreground ring-2 ring-background"><Icon className="size-3" /></span></span>
                <span className="min-w-0 flex-1 text-sm"><b>{u.name}</b> {t(`notif.${n.type}`)}<span className="block text-xs text-muted-foreground">{ago(n.minutesAgo)}</span></span>
                {unreadItem && <span className="size-2.5 rounded-full bg-primary" aria-label={t("notif.unread")} />}
              </button>
            </motion.li>
          );
        })}
      </ul>
    </>
  );
}
