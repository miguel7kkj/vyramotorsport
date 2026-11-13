import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import "@lovable.dev/cloud-auth-js/styles.css";
import { VyraLogo } from "@/components/vyra/VyraLogo";
import { GlassSurface } from "@/components/glass/GlassSurface";
import { GlassButton } from "@/components/glass/GlassButton";
import { glassToast } from "@/components/glass/GlassToast";
import i18n from "@/lib/i18n";

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>): { redirect?: string | undefined } => ({ redirect: typeof search["redirect"] === "string" && search["redirect"].startsWith("/") ? search["redirect"] : undefined }),
  head: () => ({ meta: [{ title: "Entrar · VYRA Social" }, { name: "description", content: "Entre ou crie sua conta na VYRA Social." }, { property: "og:title", content: "Entrar · VYRA Social" }, { property: "og:description", content: "Seu lugar no paddock começa aqui." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: AuthPage,
});

const schema = z.object({ email: z.string().email(), password: z.string().min(6).max(72), username: z.string(), displayName: z.string() });
type FormValues = z.infer<typeof schema>;
type Mode = "signin" | "signup" | "forgot";
function GoogleIcon() { return <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[18px]"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>; }

function AuthPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const search = Route.useSearch();
  const [mode, setMode] = useState<Mode>("signin");
  const [busy, setBusy] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { email: "", password: "", username: "", displayName: "" } });
  const destination = search.redirect ?? "/paddock";
  const submit = handleSubmit(async (values) => {
    setBusy(true);
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(values.email, { redirectTo: `${window.location.origin}/reset-password` });
        if (error) throw error;
        setConfirmed(true);
      } else if (mode === "signup") {
        const username = values.username.toLowerCase().trim();
        if (!/^[a-z0-9][a-z0-9._]{2,29}$/.test(username)) throw new Error(t("auth.usernameInvalid"));
        const { data, error } = await supabase.auth.signUp({ email: values.email, password: values.password, options: { emailRedirectTo: window.location.origin, data: { username, display_name: values.displayName.trim() || username, language: i18n.language } } });
        if (error) throw error;
        if (!data.session) setConfirmed(true); else await navigate({ to: destination });
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: values.email, password: values.password });
        if (error) throw error;
        await navigate({ to: destination });
      }
    } catch (error) { glassToast(error instanceof Error ? error.message : t("auth.error")); } finally { setBusy(false); }
  });
  const oauth = async (provider: "google" | "lovable") => {
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
    if (result.error) glassToast(result.error.message);
    setBusy(false);
  };
  return <main className="ambient grid min-h-dvh lg:grid-cols-2"><section className="relative hidden overflow-hidden lg:block"><img src="/logos/vyra-mark.svg" alt="" className="absolute -right-24 -top-24 size-[30rem] opacity-5" /><div className="relative flex h-full flex-col justify-between p-12"><Link to="/"><VyraLogo className="text-3xl" /></Link><div><p className="text-sm font-bold uppercase tracking-[.2em] text-primary">VYRA Social</p><h1 className="mt-4 max-w-lg font-display text-6xl font-black italic leading-[.95] tracking-tight">{t("auth.hero")}</h1><p className="mt-6 max-w-md text-lg text-muted-foreground">{t("landing.subtitle")}</p></div><p className="text-sm text-muted-foreground">F1 · NASCAR · INDYCAR · WEC · RORACING</p></div></section><section className="flex items-center justify-center px-5 py-10"><GlassSurface className="w-full max-w-md p-6 sm:p-8" borderRadius={32}><Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" />{t("common.back")}</Link><VyraLogo className="text-3xl lg:hidden" /><h2 className="mt-6 text-2xl font-bold tracking-tight">{confirmed ? t("auth.checkEmail") : t(`auth.${mode}Title`)}</h2><p className="mt-2 text-sm text-muted-foreground">{confirmed ? t("auth.checkEmailText") : t("auth.welcome")}</p>{confirmed ? <GlassButton className="mt-7 w-full" onClick={() => { setConfirmed(false); setMode("signin"); }}>{t("auth.backSignIn")}</GlassButton> : <><form onSubmit={submit} className="mt-7 space-y-4">{mode === "signup" && <div className="grid grid-cols-2 gap-3"><label className="text-sm"><span className="mb-1.5 block text-muted-foreground">{t("auth.name")}</span><input {...register("displayName")} required maxLength={60} className="h-12 w-full rounded-2xl border border-border bg-muted/60 px-4 outline-none focus:border-primary" /></label><label className="text-sm"><span className="mb-1.5 block text-muted-foreground">@username</span><input {...register("username")} required maxLength={30} autoCapitalize="none" className="h-12 w-full rounded-2xl border border-border bg-muted/60 px-4 outline-none focus:border-primary" /></label></div>}<label className="block text-sm"><span className="mb-1.5 block text-muted-foreground">E-mail</span><input {...register("email")} type="email" required autoComplete="email" className="h-12 w-full rounded-2xl border border-border bg-muted/60 px-4 outline-none focus:border-primary" />{errors.email && <span className="text-xs text-destructive">{t("auth.emailInvalid")}</span>}</label>{mode !== "forgot" && <label className="block text-sm"><span className="mb-1.5 block text-muted-foreground">{t("auth.password")}</span><input {...register("password")} type="password" required minLength={6} autoComplete={mode === "signup" ? "new-password" : "current-password"} className="h-12 w-full rounded-2xl border border-border bg-muted/60 px-4 outline-none focus:border-primary" /></label>}<GlassButton type="submit" variant="primary" size="lg" disabled={busy} className="w-full">{busy && <LoaderCircle className="size-4 animate-spin" />}{t(`auth.${mode}Action`)}</GlassButton></form>{mode !== "forgot" && <><div className="my-5 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />{t("auth.or")}<span className="h-px flex-1 bg-border" /></div><div className="space-y-2"><button type="button" disabled={busy} onClick={() => void oauth("google")} className="flex h-12 w-full items-center justify-center gap-2.5 rounded-2xl border border-[#8E918F] bg-[#131314] px-3 text-sm font-medium text-[#E3E3E3]"><GoogleIcon />{t("auth.google")}</button><button type="button" disabled={busy} className="lovable-auth-button w-full" onClick={() => void oauth("lovable")}>{t("auth.lovable")}</button></div></>}<div className="mt-6 text-center text-sm text-muted-foreground">{mode === "signin" && <><button onClick={() => setMode("forgot")} className="block w-full hover:text-foreground">{t("auth.forgot")}</button><button onClick={() => setMode("signup")} className="mt-3 hover:text-foreground">{t("auth.noAccount")} <b className="text-primary">{t("auth.signUp")}</b></button></>}{mode === "signup" && <button onClick={() => setMode("signin")} className="hover:text-foreground">{t("auth.hasAccount")} <b className="text-primary">{t("auth.signIn")}</b></button>}{mode === "forgot" && <button onClick={() => setMode("signin")} className="hover:text-foreground">{t("auth.backSignIn")}</button>}</div></>}</GlassSurface></section></main>;
}
