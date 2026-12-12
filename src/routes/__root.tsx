import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Outlet, Link, createRootRouteWithContext, HeadContent, Scripts, type ErrorComponentProps } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import "../lib/i18n";
import i18n, { langFromCookie } from "../lib/i18n";
import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { ThemeProvider, themeBootScript } from "../lib/theme";
import { AuthProvider } from "../lib/auth";
import { UiStoreProvider } from "../lib/ui-store";
import { GlassToaster } from "../components/glass/GlassToast";
import { VyraLogo } from "../components/vyra/VyraLogo";
import { GlassButton } from "../components/glass/GlassButton";
import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return <main className="ambient grid min-h-dvh place-items-center px-6"><div className="text-center"><VyraLogo className="justify-center text-3xl" /><p className="mt-16 font-display text-8xl font-black italic text-primary">404</p><h1 className="mt-3 text-2xl font-bold">Fora da pista</h1><p className="mt-2 text-muted-foreground">Esta página não existe ou foi movida.</p><Link to="/" className="mt-7 inline-block"><GlassButton variant="primary">Voltar ao início</GlassButton></Link></div></main>;
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  useEffect(() => { reportLovableError(error, { boundary: "tanstack_root_error_component" }); }, [error]);
  return <main className="ambient grid min-h-dvh place-items-center px-6"><div className="glass max-w-md rounded-[2rem] p-8 text-center"><h1 className="text-xl font-bold">Não foi possível abrir esta página</h1><p className="mt-2 text-sm text-muted-foreground">Tente novamente ou volte ao início.</p><GlassButton variant="primary" className="mt-6" onClick={reset}>Tentar novamente</GlassButton></div></main>;
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  staticData: { sitemap: false },
  beforeLoad: async ({ location }) => {
    if (location.pathname.startsWith('/lovable/')) return;
    const lang = langFromCookie(readCookie());
    if (i18n.language !== lang) await i18n.changeLanguage(lang);
  },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "theme-color", content: "#141518" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { name: "apple-mobile-web-app-title", content: "VYRA" },
      { title: "VYRA Social — A rede premium do automobilismo" },
      { name: "description", content: "Conecte-se a fãs, pilotos, equipes e campeonatos do automobilismo." },
      { property: "og:title", content: "VYRA Social" },
      { property: "og:description", content: "A rede social premium do automobilismo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/icons/vyra-32.png", type: "image/png", sizes: "32x32" },
      { rel: "icon", href: "/icons/vyra-192.png", type: "image/png", sizes: "192x192" },
      { rel: "apple-touch-icon", href: "/icons/vyra-180.png", sizes: "180x180" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Inter+Tight:ital,wght@1,800;1,900&display=swap" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

const readCookie = createIsomorphicFn().server(() => getRequestHeader("cookie")).client(() => document.cookie);
function RootShell({ children }: { children: ReactNode }) {
  return <html lang={i18n.language} className="dark" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeBootScript }} /><HeadContent /></head><body>{children}<Scripts /></body></html>;
}
function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return <QueryClientProvider client={queryClient}><ThemeProvider><AuthProvider><UiStoreProvider><Outlet /><GlassToaster /></UiStoreProvider></AuthProvider></ThemeProvider></QueryClientProvider>;
}
