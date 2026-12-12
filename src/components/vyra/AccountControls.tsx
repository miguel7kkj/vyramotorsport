import { useState } from "react";
import { Camera, Image as ImageIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import i18n from "@/lib/i18n";
import { useServerFn } from "@tanstack/react-start";
import { GlassModal } from "@/components/glass/GlassModal";
import { GlassButton } from "@/components/glass/GlassButton";
import { glassToast } from "@/components/glass/GlassToast";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/lib/auth";
import { useAccountSettings, useSaveAccountSettings, useBlocks, useBlock } from "@/lib/account";
import { useModalities, useUpdateProfile } from "@/lib/social";
import { supabase } from "@/integrations/supabase/client";
import { deleteOwnAccount } from "@/lib/account.functions";
import { useUploadProfileImage, type ProfileImageKind } from "@/lib/profile-media";

export type AccountPanel = "account" | "security" | "privacy" | "notifications" | "blocked" | "delete" | "signOut";
const inputClass = "mt-2 w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground outline-none focus:border-primary";

export function AccountControls({ panel, onClose }: { panel: AccountPanel | null; onClose: () => void }) {
  const { t } = useTranslation();
  return <GlassModal open={!!panel} onOpenChange={(open) => { if (!open) onClose(); }} title={panel === "signOut" ? t("accountUi.signOut") : t(`settings.${panel ?? "account"}`)}>
    {panel && <AccountContent key={panel} panel={panel} onClose={onClose} />}
  </GlassModal>;
}
function AccountContent({ panel, onClose }: { panel: AccountPanel; onClose: () => void }) {
  const { t } = useTranslation();
  const { user, profile, refreshProfile, signOut } = useAuth();
  const settings = useAccountSettings();
  const saveSettings = useSaveAccountSettings();
  const update = useUpdateProfile();
  const uploadImage = useUploadProfileImage();
  const modalities = useModalities();
  const blocks = useBlocks();
  const block = useBlock();
  const removeAccount = useServerFn(deleteOwnAccount);
  const [name, setName] = useState(profile?.name ?? "");
  const [bio, setBio] = useState(profile?.bio ?? "");
  const [modality, setModality] = useState(profile?.modality ?? "");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const fail = () => glassToast(t("accountUi.failed"));
  const success = () => glassToast(t("accountUi.saved"));
  const run = async (action: () => Promise<unknown>) => { setBusy(true); try { await action(); } catch { fail(); } finally { setBusy(false); } };

  if (panel === "signOut") return <><p>{t("accountUi.signOutConfirm")}</p><div className="mt-6 flex justify-end gap-2"><GlassButton onClick={onClose} disabled={busy}>{t("accountUi.cancel")}</GlassButton><GlassButton variant="primary" disabled={busy} onClick={() => { void run(signOut); }}>{t("accountUi.signOut")}</GlassButton></div></>;
  if (panel === "delete") return <><p className="text-sm text-muted-foreground">{t("accountUi.deleteWarning")}</p><label className="mt-4 block text-sm">{t("accountUi.confirmDelete")}<input value={confirmation} onChange={(e) => setConfirmation(e.target.value)} autoComplete="off" className={inputClass} /></label><GlassButton variant="outline" className="mt-5 w-full text-destructive" disabled={busy || confirmation !== "VYRA"} onClick={() => { void run(async () => { await removeAccount({ data: { confirmation: "VYRA" } }); await signOut(); }); }}>{t("settings.delete")}</GlassButton></>;
  if (panel === "security") return <><p className="text-sm text-muted-foreground">{t("accountUi.securityNote")}</p><GlassButton className="mt-5 w-full" variant="primary" disabled={busy} onClick={() => { void run(async () => { if (!user?.email) throw new Error("email"); const { error } = await supabase.auth.resetPasswordForEmail(user.email, { redirectTo: `${window.location.origin}/reset-password?lang=${encodeURIComponent(i18n.language)}` }); if (error) throw error; glassToast(t("accountUi.passwordSent")); }); }}>{t("accountUi.password")}</GlassButton></>;
  if (panel === "account") return <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); update.mutate({ display_name: name.trim(), bio: bio.trim(), favorite_modality: modality || null }, { onSuccess: () => { void refreshProfile(); success(); onClose(); }, onError: fail }); }}>
    <div className="grid grid-cols-2 gap-3">{(["avatar", "cover"] as ProfileImageKind[]).map((kind) => <label key={kind} className="flex min-h-20 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-muted/40 p-3 text-center text-sm hover:border-primary">{kind === "avatar" ? <Camera className="size-5 text-primary" /> : <ImageIcon className="size-5 text-primary" />}<span>{t(`accountUi.${kind}`)}</span><input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={uploadImage.isPending} onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; if (file) uploadImage.mutate({ kind, file }, { onSuccess: success, onError: () => glassToast(t("accountUi.invalidImage")) }); }} /></label>)}</div>
    {uploadImage.isPending && <p className="text-sm text-muted-foreground">{t("common.loading")}…</p>}
    <label className="block text-sm">{t("accountUi.name")}<input required maxLength={60} value={name} onChange={(e) => setName(e.target.value)} className={inputClass} /></label>
    <label className="block text-sm">{t("accountUi.bio")}<textarea maxLength={500} rows={4} value={bio} onChange={(e) => setBio(e.target.value)} className={inputClass} /></label>
    <label className="block text-sm">{t("profile.favorite")}<select className={inputClass} value={modality} onChange={(e) => setModality(e.target.value)}><option value="">—</option>{modalities.data?.map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}</select></label>
    <GlassButton type="submit" variant="primary" className="w-full" disabled={update.isPending || !name.trim()}>{t("accountUi.save")}</GlassButton>
  </form>;
  if (panel === "blocked") return <div className="space-y-3">{blocks.isPending && <div className="skeleton h-16 rounded-xl" />}{blocks.isError && <p role="alert">{t("accountUi.failed")}</p>}{blocks.data?.length === 0 && <p className="text-muted-foreground">{t("accountUi.emptyBlocks")}</p>}{blocks.data?.map((b) => <div key={b.blocked_id} className="flex items-center justify-between gap-3"><span className="min-w-0 truncate">{b.profiles?.display_name ?? b.profiles?.username ?? b.blocked_id}</span><GlassButton size="sm" disabled={block.isPending} onClick={() => block.mutate({ target: b.blocked_id, blocked: false }, { onSuccess: success, onError: fail })}>{t("accountUi.unblock")}</GlassButton></div>)}</div>;
  if (settings.isPending) return <div className="skeleton h-32 rounded-xl" />;
  if (!settings.data) return <p role="alert">{t("accountUi.failed")}</p>;
  if (panel === "privacy") return <div className="space-y-5"><label className="flex items-center justify-between gap-3"><span>{t("accountUi.private")}</span><Switch aria-label={t("accountUi.private")} checked={profile?.isPrivate ?? false} disabled={busy} onCheckedChange={(is_private) => { void run(async () => { if (!user) throw new Error("auth"); const { error } = await supabase.from("profiles").update({ is_private }).eq("id", user.id); if (error) throw error; await refreshProfile(); success(); }); }} /></label><label className="block text-sm">{t("accountUi.dm")}<select value={settings.data.dm_policy} disabled={saveSettings.isPending} onChange={(e) => saveSettings.mutate({ dm_policy: e.target.value }, { onSuccess: success, onError: fail })} className={inputClass}>{["everyone", "following", "nobody"].map((v) => <option key={v} value={v}>{t(`accountUi.${v}`)}</option>)}</select></label></div>;
  return <div className="space-y-5">{(["likes", "comments", "follows", "messages"] as const).map((kind) => <label key={kind} className="flex items-center justify-between gap-3"><span>{t(`accountUi.${kind}`)}</span><Switch aria-label={t(`accountUi.${kind}`)} checked={settings.data?.[`notify_${kind}`] ?? false} disabled={saveSettings.isPending} onCheckedChange={(value) => saveSettings.mutate({ [`notify_${kind}`]: value }, { onSuccess: success, onError: fail })} /></label>)}</div>;
}