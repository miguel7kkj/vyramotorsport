import { Link } from "@tanstack/react-router";
import { useModalities, type ModalityItem } from "@/lib/social";

/** Logo when an official file is provided, otherwise a text mark. */
export function ModalityMark({ m, className = "h-6" }: { m: Pick<ModalityItem, "short" | "hue" | "logoPath" | "name">; className?: string }) {
  if (m.name === "F1 Brookhaven") return <span className={`${className} inline-flex items-center font-black italic text-series-red`}>F1B</span>;
  if (m.logoPath) return <img src={m.logoPath} alt={m.name} className={`${className} w-auto object-contain`} loading="lazy" />;
  return <span className="font-black italic tracking-tight" style={{ color: `oklch(0.62 0.17 ${m.hue})` }}>{m.short}</span>;
}

export function ModalityBadge({ slug, large }: { slug: string | null; large?: boolean }) {
  const { data } = useModalities();
  const m = data?.find((x) => x.slug === slug);
  if (!m) return null;
  return (
    <Link to="/modalities/$slug" params={{ slug: m.slug }} onClick={(e) => e.stopPropagation()}
      className={`inline-flex items-center gap-1 rounded-full border border-border bg-muted/60 font-bold tracking-wide ${large ? "px-3 py-1 text-sm" : "px-2 py-0.5 text-[11px]"}`}
      style={{ color: `oklch(0.62 0.17 ${m.hue})` }}>
      {m.name === "F1 Brookhaven" ? <span className="text-series-red">F1B</span> : m.logoPath ? <img src={m.logoPath} alt={m.name} className={large ? "h-4" : "h-3"} /> : m.short}
    </Link>
  );
}
