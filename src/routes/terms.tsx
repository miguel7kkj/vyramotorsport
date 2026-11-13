import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/vyra/LegalPage";
export const Route = createFileRoute("/terms")({ head: () => ({ meta: [{ title: "Termos · VYRA Social" }, { name: "description", content: "Regras de uso e convivência da VYRA Social." }, { property: "og:title", content: "Termos · VYRA Social" }, { property: "og:description", content: "Termos de uso da VYRA Social." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }), component: () => <LegalPage kind="terms" /> });
