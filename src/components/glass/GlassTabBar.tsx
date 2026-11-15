import { Link, useRouterState } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useTranslation } from "react-i18next";
import { navItems, activeKey } from "@/components/vyra/nav-items";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";

export function GlassTabBar({ onCreate, unread }: { onCreate: () => void; unread: number }) {
  const { t } = useTranslation();
  const { profile } = useAuth();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const active = activeKey(path);
  return (
    <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(env(safe-area-inset-bottom),12px)] md:hidden">
      <div className="glass glass-sheen mx-auto flex max-w-md items-center justify-between rounded-[1.75rem] p-1.5">
        {navItems.map((it) => {
          const Icon = it.icon;
          const isActive = active === it.key;
          const inner = (
            <>
              {isActive && <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-[1.4rem] bg-accent" transition={{ type: "spring", stiffness: 480, damping: 36 }} />}
              <span className="relative">
                <Icon className={cn("size-[22px]", it.key === "create" && "size-7 text-primary")} strokeWidth={isActive ? 2.4 : 1.8} />
                {it.key === "notifications" && unread > 0 && <span className="absolute -right-1.5 -top-1 grid min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">{unread}</span>}
              </span>
              <span className="relative text-[10px] font-medium">{t(`nav.${it.key}`)}</span>
            </>
          );
          const cls = cn("relative flex h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-[1.4rem] transition-colors", isActive ? "text-foreground" : "text-muted-foreground");
          return it.to ? (
            <Link key={it.key} to={it.to} params={{ username: profile?.username ?? "" }} className={cls} aria-current={isActive ? "page" : undefined}>{inner}</Link>
          ) : (
            <button key={it.key} onClick={onCreate} className={cls} aria-label={t("nav.create")}>{inner}</button>
          );
        })}
      </div>
    </nav>
  );
}
