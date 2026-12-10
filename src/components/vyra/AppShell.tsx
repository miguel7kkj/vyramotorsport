import { useEffect, useRef, type ReactNode } from "react";
import { useRouter, useRouterState } from "@tanstack/react-router";
import { useReducedMotion } from "motion/react";
import { GlassTabBar } from "@/components/glass/GlassTabBar";
import { GlassNavigation } from "@/components/glass/GlassNavigation";
import { CreatePostSheet } from "./CreatePostSheet";
import { tabRoutes } from "./nav-items";
import { useUi } from "@/lib/ui-store";
import { useAuth } from "@/lib/auth";
import { useNotifications } from "@/lib/social";
import { useCommunityRealtime } from "@/lib/community-realtime";

/** Horizontal swipe between main tabs; ignores swipes starting on [data-no-swipe], inputs, media, or mostly-vertical gestures. */
function useTabSwipe(username?: string | null) {
  const router = useRouter();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const start = useRef<{ x: number; y: number; t: number } | null>(null);
  useEffect(() => {
    const onStart = (e: TouchEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest("[data-no-swipe],input,textarea,video,[role=dialog]")) { start.current = null; return; }
      const p = e.touches[0]; if (!p) return; start.current = { x: p.clientX, y: p.clientY, t: Date.now() };
    };
    const onEnd = (e: TouchEvent) => {
      const s = start.current; start.current = null; if (!s) return;
      const p = e.changedTouches[0]; if (!p) return; const dx = p.clientX - s.x; const dy = p.clientY - s.y;
      if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 2 || Date.now() - s.t > 600) return;
      const routes = tabRoutes(username); const idx = routes.indexOf(path); if (idx < 0) return;
      const next = routes[idx + (dx < 0 ? 1 : -1)]; if (next) router.history.push(next);
    };
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchend", onEnd, { passive: true });
    return () => { window.removeEventListener("touchstart", onStart); window.removeEventListener("touchend", onEnd); };
  }, [path, router, username]);
}

export function AppShell({ children }: { children: ReactNode }) {
  useCommunityRealtime();
  const { setCreateOpen } = useUi();
  const { profile } = useAuth();
  const unread = (useNotifications().data ?? []).filter((n) => !n.read).length;
  const path = useRouterState({ select: (s) => s.location.pathname });
  const reduce = useReducedMotion();
  useTabSwipe(profile?.username);
  return (
    <div className="ambient min-h-dvh">
      <div className="mx-auto flex max-w-6xl">
        <GlassNavigation onCreate={() => setCreateOpen(true)} unread={unread} />
        <main className="min-w-0 flex-1 pb-28 md:pb-10">
          <div className="mx-auto max-w-2xl">
            {/* CSS keyed animation: content stays visible in server HTML before hydration. */}
            <div key={path} className={reduce ? undefined : "animate-in fade-in slide-in-from-bottom-2 duration-300"}>
              {children}
            </div>
          </div>
        </main>
      </div>
      <GlassTabBar onCreate={() => setCreateOpen(true)} unread={unread} />
      <CreatePostSheet />
    </div>
  );
}

export function PageHeader({ title, right, children }: { title: ReactNode; right?: ReactNode; children?: ReactNode }) {
  return (
    <header className="sticky top-0 z-30 px-4 pt-[max(env(safe-area-inset-top),12px)] pb-2">
      <div className="glass glass-sheen flex flex-col rounded-[1.75rem] px-4 py-2.5">
        <div className="flex h-10 items-center justify-between gap-3"><div className="min-w-0 truncate text-lg font-semibold tracking-tight">{title}</div><div className="flex items-center gap-1.5">{right}</div></div>
        {children}
      </div>
    </header>
  );
}
