import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Eye, Languages, MessageCircle, ShieldCheck, Sparkles, Users } from "lucide-react";
import { useTranslation } from "react-i18next";
import { VyraLogo } from "@/components/vyra/VyraLogo";
import { GlassButton } from "@/components/glass/GlassButton";
import { GlassSurface } from "@/components/glass/GlassSurface";
import { useAuth } from "@/lib/auth";
import { APP_VERSION } from "@/lib/version";
import hero from "@/assets/cover-paddock.jpg";
import f1 from "@/assets/post-f1-night.jpg";
import endurance from "@/assets/post-endurance.jpg";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({ meta: [
    { title: "VYRA Social — O automobilismo nos une" },
    { name: "description", content: "A rede social premium para fãs, pilotos, equipes e criadores do automobilismo." },
    { property: "og:title", content: "VYRA Social — O automobilismo nos une" },
    { property: "og:description", content: "Seu paddock, suas categorias, sua comunidade." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: LandingPage,
});

const features = [
  { icon: Users, title: "Seu paddock", text: "Pilotos, equipes e fãs reunidos em uma experiência feita para quem vive corridas." },
  { icon: MessageCircle, title: "Conversas em movimento", text: "Publicações, comunidades e mensagens privadas com atualização em tempo real." },
  { icon: Languages, title: "Sem fronteiras", text: "Três idiomas na interface e tradução de publicações quando você quiser." },
  { icon: ShieldCheck, title: "Privacidade de verdade", text: "Controle de acesso, denúncias e dados protegidos em cada interação." },
];

function LandingPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const reduce = useReducedMotion();
  const enter = reduce ? {} : { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.2 }, transition: { type: "spring" as const, stiffness: 90, damping: 20 } };
  return <main className="ambient min-h-dvh overflow-hidden">
    <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8"><VyraLogo className="text-2xl" /><nav className="flex items-center gap-2"><Link to="/auth"><GlassButton variant="ghost" className="hidden sm:inline-flex">{t("auth.signIn")}</GlassButton></Link><Link to={user ? "/paddock" : "/auth"}><GlassButton variant="primary">{user ? t("landing.open") : t("landing.join")}<ArrowRight className="size-4" /></GlassButton></Link></nav></header>
    <section className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-12 lg:grid-cols-[1.02fr_.98fr] lg:px-8 lg:pb-28 lg:pt-20">
      <motion.div {...enter}>
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1.5 text-xs font-semibold uppercase tracking-[.16em] text-muted-foreground"><Sparkles className="size-3.5 text-primary" />{t("landing.eyebrow")}</div>
        <h1 className="max-w-3xl font-display text-[clamp(3.5rem,8vw,7.5rem)] font-black italic leading-[.88] tracking-[-.065em]">{t("landing.titleA")}<br /><span className="text-primary">{t("landing.titleB")}</span></h1>
        <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground">{t("landing.subtitle")}</p>
        <div className="mt-8 flex flex-wrap gap-3"><Link to={user ? "/paddock" : "/auth"}><GlassButton variant="primary" size="lg">{user ? t("landing.open") : t("landing.join")}<ArrowRight className="size-5" /></GlassButton></Link><a href="#experience"><GlassButton size="lg" variant="outline">{t("landing.discover")}</GlassButton></a></div>
        <div className="mt-9 flex items-center gap-5 text-sm text-muted-foreground"><span className="flex items-center gap-2"><Eye className="size-4 text-primary" />{t("landing.live")}</span><span>PT · EN · ES</span></div>
      </motion.div>
      <motion.div className="relative mx-auto w-full max-w-xl" initial={reduce ? false : { opacity: 0, scale: .94, rotate: 2 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 75, damping: 18 }}>
        <div className="relative aspect-[4/4.4] overflow-hidden rounded-[2.5rem] border border-glass-border shadow-2xl"><img src={hero} alt="Carro de corrida visto no paddock" className="size-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
          <GlassSurface className="absolute inset-x-5 bottom-5 p-5" borderRadius={28}><div className="flex items-center justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-widest text-primary">F1 Brookhaven</p><p className="mt-1 font-display text-2xl font-black italic">Roracing</p><p className="text-sm text-muted-foreground">Roblox Racing · VYRA</p></div><span className="font-display text-4xl font-black italic text-series-red">F1B</span></div></GlassSurface>
        </div>
        <motion.img src={f1} alt="Corrida noturna de Fórmula 1" className="absolute -left-8 top-12 hidden w-36 rotate-[-8deg] rounded-2xl border border-glass-border object-cover shadow-xl sm:block" animate={reduce ? {} : { y: [0, -8, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }} />
        <motion.img src={endurance} alt="Protótipo de endurance" className="absolute -right-5 bottom-28 hidden w-40 rotate-[7deg] rounded-2xl border border-glass-border object-cover shadow-xl sm:block" animate={reduce ? {} : { y: [0, 9, 0] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }} />
      </motion.div>
    </section>
    <section id="experience" className="mx-auto max-w-7xl px-5 py-20 lg:px-8"><motion.div {...enter} className="max-w-2xl"><p className="text-sm font-bold uppercase tracking-[.18em] text-primary">{t("landing.features")}</p><h2 className="mt-3 font-display text-4xl font-black italic tracking-tight sm:text-5xl">{t("landing.built")}</h2></motion.div><div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{features.map((feature, index) => <motion.article key={feature.title} {...enter} transition={{ delay: index * .06, type: "spring", stiffness: 90, damping: 20 }} className="glass glass-sheen rounded-[2rem] p-6"><feature.icon className="size-6 text-primary" /><h3 className="mt-8 text-lg font-bold">{feature.title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.text}</p></motion.article>)}</div></section>
    <section className="mx-auto max-w-7xl px-5 pb-20 lg:px-8"><GlassSurface className="relative overflow-hidden p-8 text-center sm:p-14" borderRadius={36}><p className="text-sm font-bold uppercase tracking-widest text-primary">VYRA Social</p><h2 className="mx-auto mt-3 max-w-2xl font-display text-4xl font-black italic tracking-tight sm:text-5xl">{t("landing.cta")}</h2><Link to={user ? "/paddock" : "/auth"} className="mt-7 inline-block"><GlassButton variant="primary" size="lg">{user ? t("landing.open") : t("landing.join")}<ArrowRight className="size-5" /></GlassButton></Link></GlassSurface></section>
    <footer className="border-t border-border"><div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between lg:px-8"><VyraLogo /><div className="flex gap-5"><Link to="/privacy" className="hover:text-foreground">{t("legal.privacy")}</Link><Link to="/terms" className="hover:text-foreground">{t("legal.terms")}</Link></div><span>© 2026 VYRA · {APP_VERSION}</span></div></footer>
  </main>;
}
