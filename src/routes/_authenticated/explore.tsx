import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { TrendingUp } from "lucide-react";
import { useTranslation } from "react-i18next";
import { PageHeader } from "@/components/vyra/AppShell";
import { GlassSearchBar } from "@/components/glass/GlassSearchBar";
import { PostCard } from "@/components/vyra/PostCard";
import { Avatar } from "@/components/vyra/Avatar";
import { posts, users, trending, modalities, compact } from "@/data/demo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/explore")({
  validateSearch: (s: Record<string, unknown>): { q?: string | undefined } => ({ q: typeof s["q"] === "string" ? s["q"].slice(0, 80) : undefined }),
  head: () => ({ meta: [
    { title: "Explorar · VYRA Social" },
    { name: "description", content: "Pesquise pilotos, equipes, hashtags e modalidades do automobilismo." },
    { property: "og:title", content: "Explorar · VYRA Social" },
    { property: "og:description", content: "Tendências e pesquisa na VYRA Social." },
  ] }),
  component: Explore,
});

type F = "all" | "people" | "posts" | "tags";
function Explore() {
  const { t } = useTranslation();
  const { q: initial } = Route.useSearch();
  const [q, setQ] = useState(initial ?? "");
  const [f, setF] = useState<F>("all");
  const term = q.trim().toLowerCase().replace(/^[#@]/, "");
  const r = useMemo(() => ({
    people: users.filter((u) => (u.name + u.username).toLowerCase().includes(term)),
    posts: posts.filter((p) => p.text.toLowerCase().includes(term)),
    tags: trending.filter((x) => x.tag.toLowerCase().includes(term)),
  }), [term]);
  const show = (k: Exclude<F, "all">) => f === "all" || f === k;
  return (
    <>
      <PageHeader title={t("nav.explore")}>
        <div className="mt-2"><GlassSearchBar value={q} onChange={setQ} placeholder={t("explore.search")} /></div>
        <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto" data-no-swipe>
          {(["all", "people", "posts", "tags"] as F[]).map((k) => (
            <button key={k} onClick={() => setF(k)} className={cn("shrink-0 rounded-full px-3.5 py-1.5 text-sm transition-colors", f === k ? "bg-foreground text-background" : "bg-muted/60 text-muted-foreground")}>{t(`explore.${k}`)}</button>
          ))}
        </div>
      </PageHeader>
      <div className="space-y-6 px-4 pt-2">
        {!term && (
          <>
            <section>
              <h2 className="mb-3 flex items-center gap-2 font-semibold"><TrendingUp className="size-4 text-primary" />{t("explore.trending")}</h2>
              <div className="grid grid-cols-2 gap-2">
                {trending.map((x, i) => (
                  <button key={x.tag} onClick={() => setQ("#" + x.tag)} className="rounded-2xl border border-border bg-card p-3 text-left transition-colors hover:bg-accent">
                    <div className="text-xs text-muted-foreground">#{i + 1}</div><div className="font-semibold">#{x.tag}</div><div className="text-xs text-muted-foreground">{compact(x.count)}</div>
                  </button>
                ))}
              </div>
            </section>
            <section>
              <div className="mb-3 flex items-center justify-between"><h2 className="font-semibold">{t("nav.modalities")}</h2><Link to="/modalities" className="text-sm text-primary">→</Link></div>
              <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4" data-no-swipe>
                {modalities.map((m) => (
                  <Link key={m.slug} to="/modalities/$slug" params={{ slug: m.slug }} className="w-32 shrink-0 rounded-2xl border border-border bg-card p-3">
                    <div className="text-lg font-black italic" style={{ color: `oklch(0.62 0.17 ${m.hue})` }}>{m.short}</div>
                    <div className="truncate text-sm">{m.name}</div>
                  </Link>
                ))}
              </div>
            </section>
          </>
        )}
        {term && (
          <>
            {show("people") && r.people.length > 0 && <section className="space-y-2"><h2 className="font-semibold">{t("explore.people")}</h2>{r.people.map((u) => (
              <Link key={u.id} to="/u/$username" params={{ username: u.username }} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3 hover:bg-accent"><Avatar user={u} /><div className="min-w-0"><div className="font-semibold">{u.name}</div><div className="truncate text-sm text-muted-foreground">@{u.username}</div></div></Link>
            ))}</section>}
            {show("tags") && r.tags.length > 0 && <section><h2 className="mb-2 font-semibold">{t("explore.tags")}</h2><div className="flex flex-wrap gap-2">{r.tags.map((x) => <span key={x.tag} className="rounded-full bg-muted px-3 py-1 text-sm">#{x.tag}</span>)}</div></section>}
            {show("posts") && r.posts.length > 0 && <section className="space-y-3"><h2 className="font-semibold">{t("explore.posts")}</h2>{r.posts.map((p) => <PostCard key={p.id} post={p} />)}</section>}
            {!r.people.length && !r.posts.length && !r.tags.length && <p className="py-10 text-center text-muted-foreground">{t("explore.noResults")}</p>}
          </>
        )}
      </div>
    </>
  );
}
