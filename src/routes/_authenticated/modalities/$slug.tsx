import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Users } from "lucide-react";
import { useTranslation } from "react-i18next";
import { PageHeader } from "@/components/vyra/AppShell";
import { FeedList } from "@/components/vyra/FeedList";
import { GlassButton } from "@/components/glass/GlassButton";
import { glassToast } from "@/components/glass/GlassToast";
import { useModalities } from "@/lib/social";

const compact = (n: number) => new Intl.NumberFormat(undefined, { notation: "compact" }).format(n);

export const Route = createFileRoute("/_authenticated/modalities/$slug")({
  head: ({ params }) => {
    const n = params.slug.toUpperCase();
    return { meta: [{ title: `${n} · VYRA Social` }, { name: "description", content: `Publicações e comunidades de ${n}.` }, { property: "og:title", content: `${n} · VYRA Social` }, { property: "og:description", content: `Comunidade de ${n} na VYRA Social.` }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] };
  },
  component: ModalityPage,
});

function ModalityPage() {
  const { t } = useTranslation();
  const { slug } = Route.useParams();
  const { data, isLoading } = useModalities();
  const m = data?.find((x) => x.slug === slug);
  if (isLoading) return <div className="p-6 text-muted-foreground">…</div>;
  if (!m) return <div className="p-6"><Link to="/modalities" className="text-primary">{t("common.back")}</Link></div>;
  return (
    <>
      <PageHeader title={<span className="flex items-center gap-2"><Link to="/modalities" aria-label={t("common.back")} className="grid size-8 place-items-center rounded-full hover:bg-accent"><ArrowLeft className="size-5" /></Link>{m.name}</span>} />
      <div className="px-4">
        <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-5">
          <div className="absolute -right-10 -top-10 size-40 rounded-full opacity-25 blur-3xl" style={{ background: `oklch(0.62 0.2 ${m.hue})` }} />
          {m.logoPath ? <img src={m.logoPath} alt={m.name} className="relative h-14 w-auto object-contain" /> : <div className="relative text-4xl font-black italic" style={{ color: `oklch(0.62 0.17 ${m.hue})` }}>{m.short}</div>}
          <p className="relative mt-2 text-sm text-muted-foreground">{m.topic}</p>
          <div className="relative mt-2 flex items-center justify-between"><span className="flex items-center gap-1.5 text-sm text-muted-foreground"><Users className="size-4" />{compact(m.members)} {t("mod.members")}</span><GlassButton variant="primary" size="sm" onClick={() => glassToast(t("settings.soon"))}>{t("mod.join")}</GlassButton></div>
        </div>
        <h2 className="mt-6 mb-2 font-semibold">{t("profile.posts")}</h2>
        <div className="space-y-3"><FeedList kind={{ type: "modality", slug: m.slug }} /></div>
      </div>
    </>
  );
}
