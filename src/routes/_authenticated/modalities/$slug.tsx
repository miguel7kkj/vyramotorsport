import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Users } from "lucide-react";
import { useTranslation } from "react-i18next";
import { PageHeader } from "@/components/vyra/AppShell";
import { PostCard } from "@/components/vyra/PostCard";
import { GlassButton } from "@/components/glass/GlassButton";
import { glassToast } from "@/components/glass/GlassToast";
import { modalityBySlug, posts, compact } from "@/data/demo";

export const Route = createFileRoute("/_authenticated/modalities/$slug")({
  loader: ({ params }) => { const m = modalityBySlug(params.slug); if (!m) throw notFound(); return { m }; },
  head: ({ loaderData }) => {
    const n = loaderData?.m.name ?? "Modalidade";
    return { meta: [{ title: `${n} · VYRA Social` }, { name: "description", content: `Publicações e comunidades de ${n}.` }, { property: "og:title", content: `${n} · VYRA Social` }, { property: "og:description", content: `Comunidade de ${n} na VYRA Social.` }] };
  },
  component: ModalityPage,
});

function ModalityPage() {
  const { t } = useTranslation();
  const { m } = Route.useLoaderData();
  const list = posts.filter((p) => p.modality === m.slug);
  return (
    <>
      <PageHeader title={<span className="flex items-center gap-2"><Link to="/modalities" aria-label={t("common.back")} className="grid size-8 place-items-center rounded-full hover:bg-accent"><ArrowLeft className="size-5" /></Link>{m.name}</span>} />
      <div className="px-4">
        <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-5">
          <div className="absolute -right-10 -top-10 size-40 rounded-full opacity-25 blur-3xl" style={{ background: `oklch(0.62 0.2 ${m.hue})` }} />
          <div className="relative text-4xl font-black italic" style={{ color: `oklch(0.62 0.17 ${m.hue})` }}>{m.short}</div>
          <div className="relative mt-2 flex items-center justify-between"><span className="flex items-center gap-1.5 text-sm text-muted-foreground"><Users className="size-4" />{compact(m.members)} {t("mod.members")}</span><GlassButton variant="primary" size="sm" onClick={() => glassToast(t("settings.soon"))}>{t("mod.join")}</GlassButton></div>
        </div>
        <h2 className="mt-6 mb-2 font-semibold">{t("mod.communities")}</h2>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4" data-no-swipe>{m.communities.map((c) => <span key={c} className="shrink-0 rounded-full border border-border bg-card px-4 py-2 text-sm">{c}</span>)}</div>
        <h2 className="mt-6 mb-2 font-semibold">{t("profile.posts")}</h2>
        <div className="space-y-3">{list.length ? list.map((p) => <PostCard key={p.id} post={p} />) : <p className="py-8 text-center text-muted-foreground">—</p>}</div>
      </div>
    </>
  );
}
