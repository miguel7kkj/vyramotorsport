import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { GlassSurface } from "@/components/glass/GlassSurface";
import { GlassButton } from "@/components/glass/GlassButton";
import { glassToast } from "@/components/glass/GlassToast";
import { VyraLogo } from "@/components/vyra/VyraLogo";

export const Route = createFileRoute("/reset-password")({ head: () => ({ meta: [{ title: "Nova senha · VYRA Social" }, { name: "description", content: "Defina uma nova senha para sua conta VYRA." }, { property: "og:title", content: "Nova senha · VYRA Social" }, { property: "og:description", content: "Recupere o acesso à sua conta." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }), component: ResetPassword });
function ResetPassword() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (window.location.hash.includes("type=recovery")) setReady(true); const { data } = supabase.auth.onAuthStateChange((event) => { if (event === "PASSWORD_RECOVERY") setReady(true); }); return () => data.subscription.unsubscribe(); }, []);
  const update = async () => { setBusy(true); const { error } = await supabase.auth.updateUser({ password }); setBusy(false); if (error) { glassToast(error.message); return; } glassToast(t("auth.passwordUpdated")); await navigate({ to: "/paddock" }); };
  return <main className="ambient grid min-h-dvh place-items-center px-5"><GlassSurface className="w-full max-w-md p-8" borderRadius={32}><VyraLogo className="text-3xl" /><h1 className="mt-8 text-2xl font-bold">{t("auth.resetTitle")}</h1>{ready ? <><label className="mt-6 block text-sm text-muted-foreground">{t("auth.newPassword")}<input type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 h-12 w-full rounded-2xl border border-border bg-muted/60 px-4 text-foreground outline-none focus:border-primary" /></label><GlassButton variant="primary" className="mt-5 w-full" disabled={busy || password.length < 6} onClick={() => void update()}>{t("auth.updatePassword")}</GlassButton></> : <><p className="mt-3 text-sm text-muted-foreground">{t("auth.recoveryInvalid")}</p><Link to="/auth" className="mt-6 inline-block"><GlassButton>{t("auth.backSignIn")}</GlassButton></Link></>}</GlassSurface></main>;
}
