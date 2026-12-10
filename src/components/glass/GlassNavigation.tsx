import { Link, useRouterState } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useTranslation } from "react-i18next";
import { Flag, Settings, Feather, Mail, LogOut } from "lucide-react";
import { useState } from "react";
import { AccountControls } from "@/components/vyra/AccountControls";
import { navItems, activeKey } from "@/components/vyra/nav-items";
import { VyraLogo } from "@/components/vyra/VyraLogo";
import { GlassButton } from "./GlassButton";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";

/** Desktop/tablet side navigation. */
export function GlassNavigation({ onCreate, unread }: { onCreate: () => void; unread: number }) {
  const { t } = useTranslation();
  const { profile } = useAuth();
  const [exit, setExit] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });
  let active: string = activeKey(path);
  if (path.startsWith("/modalities")) active = "modalities";
  if (path.startsWith("/settings")) active = "settings";
  if (path.startsWith("/messages")) active = "messages";
  const items = [
    ...navItems.filter((i) => i.to).map((i) => ({ key: i.key, to: i.to as string, icon: i.icon })),
    { key: "modalities", to: "/modalities", icon: Flag },
    { key: "messages", to: "/messages", icon: Mail },
    { key: "settings", to: "/settings", icon: Settings },
  ];
  return (
    <aside className="sticky top-0 hidden h-dvh w-20 shrink-0 flex-col gap-2 px-3 py-6 md:flex lg:w-64">
      <Link to="/paddock" className="mb-6 px-3"><VyraLogo className="hidden lg:inline-flex" /><span className="lg:hidden"><VyraLogo className="[&>:not(svg)]:hidden" /></span></Link>
      <nav className="glass glass-sheen flex flex-col gap-1 rounded-[1.75rem] p-2" aria-label="Principal">
        {items.map((it) => {
          const Icon = it.icon; const on = active === it.key;
          return (
            <Link key={it.key} to={it.to as "/u/$username"} params={{ username: profile?.username ?? "" }} className={cn("relative flex h-12 items-center gap-3 rounded-2xl px-3 text-[15px] transition-colors", on ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground")}>
              {on && <motion.span layoutId="side-pill" className="absolute inset-0 rounded-2xl bg-accent" transition={{ type: "spring", stiffness: 480, damping: 36 }} />}
              <span className="relative"><Icon className="size-[22px]" />
                {it.key === "notifications" && unread > 0 && <span className="absolute -right-1.5 -top-1 grid min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">{unread}</span>}
              </span>
              <span className="relative hidden lg:inline">{t(`nav.${it.key}`)}</span>
            </Link>
          );
        })}
      </nav>
      <GlassButton variant="primary" size="lg" onClick={onCreate} className="mt-3 w-full px-0"><Feather className="size-5" /><span className="hidden lg:inline">{t("nav.create")}</span></GlassButton>
      <GlassButton variant="ghost" aria-label={t("accountUi.signOut")} onClick={() => setExit(true)} className="mt-auto w-full px-0"><LogOut className="size-5" /><span className="hidden lg:inline">{t("accountUi.signOut")}</span></GlassButton>
      <AccountControls panel={exit ? "signOut" : null} onClose={() => setExit(false)} />
    </aside>
  );
}
