import { Link } from "@tanstack/react-router";
import { modalityBySlug } from "@/data/demo";
/** Text badge only — official series logos are not invented; provided logo files can replace this later. */
export function ModalityBadge({ slug, large }: { slug: string; large?: boolean }) {
  const m = modalityBySlug(slug);
  if (!m) return null;
  return (
    <Link to="/modalities/$slug" params={{ slug }} onClick={(e) => e.stopPropagation()}
      className={`inline-flex items-center rounded-full border border-border bg-muted/60 font-bold tracking-wide ${large ? "px-3 py-1 text-sm" : "px-2 py-0.5 text-[11px]"}`}
      style={{ color: `oklch(0.62 0.17 ${m.hue})` }}>
      {m.short}
    </Link>
  );
}
