import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "motion/react";
import { ArrowLeft, User, Shield, Lock, Bell, Palette, Languages, UserX, Trash2, Info, ChevronRight, Check, LogOut, SlidersHorizontal, type LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { PageHeader } from "@/components/vyra/AppShell";
import { GlassModal } from "@/components/glass/GlassModal";
import { glassToast } from "@/components/glass/GlassToast";
import { VyraLogo } from "@/components/vyra/VyraLogo";
import { useTheme, type Theme } from "@/lib/theme";
import { useAuth } from "@/lib/auth";
import { setLang, LANGS, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { GlassButton } from "@/components/glass/GlassButton";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { AccountControls, type AccountPanel } from "@/components/vyra/AccountControls";
import { useStaff } from "@/lib/account";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({ meta: [
    { title: "Configurações · VYRA Social" },
    { name: "description", content: "Aparência, idioma, privacidade e conta na VYRA Social." },
    { property: "og:title", content: "Configurações · VYRA Social" },
    { property: "og:description", content: "Ajuste sua experiência na VYRA Social." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: SettingsPage,
});

const langNames: Record<Lang, string> = { "pt-BR": "Português (Brasil)", en: "English", es: "Español" };
const swatch: Record<Theme, string> = { light: "light bg-background", dark: "dark bg-background", amoled: "amoled bg-background" };

function Row({ icon: Icon, label, value, onClick, destructive }: { icon: LucideIcon; label: string; value?: string; onClick: () => void; destructive?: boolean }) {
  return (
    <GlassButton variant="ghost" onClick={onClick} className={cn("h-auto w-full justify-start rounded-none px-4 py-3.5 text-left", destructive && "text-destructive")}>
      <span className={cn("grid size-8 place-items-center rounded-xl", destructive ? "bg-destructive/15" : "bg-muted")}><Icon className="size-4" /></span>
      <span className="flex-1 text-[15px]">{label}</span>
      {value && <span className="text-sm text-muted-foreground">{value}</span>}
      <ChevronRight className="size-4 text-muted-foreground" />
    </GlassButton>
  );
}

function SettingsPage() {
  const { t, i18n } = useTranslation();
  const { theme, setTheme, glassEnabled, setGlassEnabled, glassStrength, setGlassStrength } = useTheme();
  const { savePreferences } = useAuth();
  const [about, setAbout] = useState(false);
  const [panel, setPanel] = useState<AccountPanel | null>(null);
  const staff = useStaff();
  const saveFailed = () => glassToast(t("settings.saveError"));
  const changeTheme = (next: Theme) => { setTheme(next); void savePreferences({ theme: next }).catch(saveFailed); };
  const changeLang = (next: Lang) => { setLang(next); void savePreferences({ language: next }).catch(saveFailed); };
  return (
    <>
      <PageHeader title={<span className="flex items-center gap-2"><Link to="/paddock" aria-label={t("common.back")} className="grid size-8 place-items-center rounded-full hover:bg-accent"><ArrowLeft className="size-5" /></Link>{t("settings.title")}</span>} />
      <div className="space-y-5 px-4 pt-2">
        <section>
          <h2 className="mb-2 flex items-center gap-2 px-1 text-sm font-medium text-muted-foreground"><Palette className="size-4" />{t("settings.appearance")}</h2>
          <div className="grid grid-cols-3 gap-2">
            {(["light", "dark", "amoled"] as Theme[]).map((k) => (
              <motion.button key={k} whileTap={{ scale: 0.96 }} onClick={() => changeTheme(k)} aria-pressed={theme === k}
                className={cn("rounded-2xl border-2 bg-card p-2 transition-colors", theme === k ? "border-primary" : "border-border")}>
                <div className={cn("relative h-16 rounded-xl border border-border", swatch[k])}><div className="absolute inset-x-2 bottom-2 h-3 rounded-full bg-primary" /></div>
                <div className="mt-2 flex items-center justify-center gap-1 text-sm">{theme === k && <Check className="size-3.5 text-primary" />}{t(`settings.theme.${k}`)}</div>
              </motion.button>
            ))}
          </div>
        </section>
        <section className="space-y-5 border-b border-border py-4" data-no-swipe>
          <label className="flex items-center justify-between"><span className="flex items-center gap-2"><SlidersHorizontal className="size-4" />{t("accountUi.glass")}</span><Switch aria-label={t("accountUi.glass")} checked={glassEnabled} onCheckedChange={(enabled) => { setGlassEnabled(enabled); void savePreferences({ glassEnabled: enabled }).catch(saveFailed); }} /></label>
          <div className="space-y-3"><div className="flex justify-between text-sm"><span>{t("accountUi.strength")}</span><span className="tabular-nums text-muted-foreground">{glassStrength}%</span></div><Slider aria-label={t("accountUi.strength")} min={0} max={100} step={1} value={[glassStrength]} disabled={!glassEnabled} onValueChange={(values) => { const value = values[0]; if (value !== undefined) setGlassStrength(value); }} onValueCommit={(values) => { const value = values[0]; if (value !== undefined) void savePreferences({ glassStrength: value }).catch(saveFailed); }} /></div>
        </section>
        <section>
          <h2 className="mb-2 flex items-center gap-2 px-1 text-sm font-medium text-muted-foreground"><Languages className="size-4" />{t("settings.language")}</h2>
          <div className="overflow-hidden rounded-3xl border border-border bg-card">
            {LANGS.map((l) => (
              <button key={l} onClick={() => changeLang(l)} className="flex w-full items-center justify-between px-4 py-3.5 text-[15px] hover:bg-accent">{langNames[l]}{i18n.language === l && <Check className="size-4 text-primary" />}</button>
            ))}
          </div>
        </section>
        <section className="divide-y divide-border overflow-hidden rounded-3xl border border-border bg-card">
          <Row icon={User} label={t("settings.account")} onClick={() => setPanel("account")} />
          <Row icon={Shield} label={t("settings.security")} onClick={() => setPanel("security")} />
          <Row icon={Lock} label={t("settings.privacy")} onClick={() => setPanel("privacy")} />
          <Row icon={Bell} label={t("settings.notifications")} onClick={() => setPanel("notifications")} />
          <Row icon={UserX} label={t("settings.blocked")} onClick={() => setPanel("blocked")} />
          {staff.data && <Link to="/moderation" className="flex items-center gap-3 px-4 py-3.5 text-sm"><Shield className="size-4" />{t("accountUi.moderation")}</Link>}
        </section>
        <section className="divide-y divide-border overflow-hidden rounded-3xl border border-border bg-card">
          <Row icon={Info} label={t("settings.about")} onClick={() => setAbout(true)} />
          <Row icon={LogOut} label={t("accountUi.signOut")} onClick={() => setPanel("signOut")} />
          <Row icon={Trash2} label={t("settings.delete")} destructive onClick={() => setPanel("delete")} />
        </section>
      </div>
      <GlassModal open={about} onOpenChange={setAbout} title={t("settings.about")}>
        <VyraLogo className="text-3xl" />
        <p className="mt-3 text-sm text-muted-foreground">{t("accountUi.about")}</p>
      </GlassModal>
      <AccountControls panel={panel} onClose={() => setPanel(null)} />
    </>
  );
}
