import { createFileRoute } from "@tanstack/react-router";
import { PreviewEntry } from "@/preview/Entry";
import stylesheet from "@/preview/preview.css?url";

export const Route = createFileRoute("/preview/")({
  staticData: { sitemap: false },
  validateSearch: (search: Record<string, unknown>) => ({
    documento:
      search["documento"] === "termos" || search["documento"] === "privacidade"
        ? search["documento"]
        : undefined,
  }),
  head: () => ({
    meta: [
      { title: "VYRA • Motorsport Network | Prévia" },
      { name: "robots", content: "noindex, nofollow" },
      {
        name: "description",
        content: "Conheça o novo Paddock, suas categorias e a comunidade da VYRA.",
      },
    ],
    links: [{ rel: "stylesheet", href: stylesheet }],
  }),
  component: PreviewRoute,
});
function PreviewRoute() {
  const { documento } = Route.useSearch();
  return <PreviewEntry documentName={documento} />;
}
