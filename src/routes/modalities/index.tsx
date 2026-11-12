import { createFileRoute, Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { PageHeader } from "@/components/vyra/AppShell";
import { modalities, compact } from "@/data/demo";

export const Route = createFileRoute("/modalities/")({
  head: () => ({ meta: [
    { title: "Modalidades · VYRA Social" },
    { name: "description", content: "Fórmula 1, NASCAR, IndyCar, F2, F3, Endurance, Kart e mais." },
    { property: "og:title", content: "Modalidades · VYRA Social" },
    { property: "og:description", content: "Comunidades por categoria do automobilismo." },
  ] }),
  component: Modalities,
});

function Modalities() {
  const { t } = useTranslation();
  return (
    <>
      <PageHeader title={t("mod.title")} />
      <p className="px-5 pb-3 text-sm text-muted-foreground">{t("mod.subtitle")}</p>
      <div className="grid grid-cols-2 gap-3 px-4 sm:grid-cols-3">
        {modalities.map((m) => (
          <Link key={m.slug} to="/modalities/$slug" params={{ slug: m.slug }} className="group relative overflow-hidden rounded-3xl border border-border bg-card p-4 transition-transform active:scale-[0.98]">
            <div className="absolute -right-6 -top-6 size-24 rounded-full opacity-20 blur-2xl" style={{ background: `oklch(0.62 0.2 ${m.hue})` }} />
            <div className="relative text-2xl font-black italic tracking-tight" style={{ color: `oklch(0.62 0.17 ${m.hue})` }}>{m.short}</div>
            <div className="relative mt-6 font-semibold">{m.name}</div>
            <div className="relative text-xs text-muted-foreground">{compact(m.members)} {t("mod.members")}</div>
          </Link>
        ))}
      </div>
    </>
  );
}
