import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { LayoutGrid, List, SlidersHorizontal } from "lucide-react";
import { GlassDropdown } from "@/components/glass/GlassDropdown";
import { GlassButton } from "@/components/glass/GlassButton";
import { PageHeader } from "@/components/vyra/AppShell";
import { useModalities } from "@/lib/social";

const compact = (n: number) => new Intl.NumberFormat(undefined, { notation: "compact" }).format(n);

export const Route = createFileRoute("/_authenticated/modalities/")({
  head: () => ({ meta: [
    { title: "Modalidades · VYRA Social" },
    { name: "description", content: "Fórmula 1, NASCAR, IndyCar, F2, F3, Endurance, Kart e mais." },
    { property: "og:title", content: "Modalidades · VYRA Social" },
    { property: "og:description", content: "Comunidades por categoria do automobilismo." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Modalities,
});

function Modalities() {
  const { t } = useTranslation();
  const [view, setView] = useState<"grid" | "list">("grid");
  const [sort, setSort] = useState<"members" | "name">("members");
  const { data: modalities = [] } = useModalities();
  const list = [...modalities].sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name) : b.members - a.members));
  return (
    <>
      <PageHeader title={t("mod.title")} right={
        <GlassDropdown trigger={<GlassButton size="sm" variant="ghost" aria-label={t("mod.view")}><SlidersHorizontal className="size-4" />{t("mod.view")}</GlassButton>}
          items={[
            { label: t("mod.grid"), icon: LayoutGrid, onSelect: () => setView("grid") },
            { label: t("mod.list"), icon: List, onSelect: () => setView("list") },
            { label: t("mod.byMembers"), onSelect: () => setSort("members") },
            { label: t("mod.byName"), onSelect: () => setSort("name") },
          ]} />
      } />
      <p className="px-5 pb-3 text-sm text-muted-foreground">{t("mod.subtitle")}</p>
      {view === "grid" ? (
        <div className="grid grid-cols-2 gap-3 px-4 sm:grid-cols-3">
          {list.map((m) => (
            <Link key={m.slug} to="/modalities/$slug" params={{ slug: m.slug }} className="group relative overflow-hidden rounded-3xl border border-border bg-card p-4 transition-transform active:scale-[0.98]">
              <div className="absolute -right-6 -top-6 size-24 rounded-full opacity-20 blur-2xl" style={{ background: `oklch(0.62 0.2 ${m.hue})` }} />
              <div className="relative text-2xl font-black italic tracking-tight" style={{ color: `oklch(0.62 0.17 ${m.hue})` }}>{m.short}</div>
              <div className="relative mt-6 font-semibold">{m.name}</div>
              <div className="relative text-xs text-muted-foreground">{compact(m.members)} {t("mod.members")}</div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="mx-4 divide-y divide-border overflow-hidden rounded-3xl border border-border bg-card">
          {list.map((m) => (
            <Link key={m.slug} to="/modalities/$slug" params={{ slug: m.slug }} className="flex items-center gap-3 px-4 py-3 hover:bg-accent">
              <span className="grid h-10 w-14 place-items-center rounded-xl bg-muted text-sm font-black italic" style={{ color: `oklch(0.62 0.17 ${m.hue})` }}>{m.short}</span>
              <span className="flex-1 font-medium">{m.name}</span>
              <span className="text-xs text-muted-foreground">{compact(m.members)}</span>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
