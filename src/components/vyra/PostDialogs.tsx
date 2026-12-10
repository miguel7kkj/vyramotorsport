import { useState } from "react";
import { useTranslation } from "react-i18next";
import { GlassModal } from "@/components/glass/GlassModal";
import { GlassButton } from "@/components/glass/GlassButton";
import { glassToast } from "@/components/glass/GlassToast";
import { useReport } from "@/lib/account";
import { useConversations, useSendMessage } from "@/lib/messages";
import type { SocialPost } from "@/lib/types";

export function ReportDialog({ post, open, onClose }: { post: SocialPost; open: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const [reason, setReason] = useState("");
  const report = useReport();
  return <GlassModal open={open} onOpenChange={(value) => { if (!value) onClose(); }} title={t("post.report")}><form onSubmit={(e) => { e.preventDefault(); report.mutate({ postId: post.id, userId: post.author.id, reason }, { onSuccess: () => { glassToast(t("accountUi.reported")); setReason(""); onClose(); }, onError: () => glassToast(t("accountUi.failed")) }); }}><label className="block text-sm">{t("accountUi.reason")}<textarea required maxLength={1000} rows={4} value={reason} onChange={(e) => setReason(e.target.value)} className="mt-2 w-full rounded-xl border border-border bg-background p-3" /></label><GlassButton type="submit" variant="primary" className="mt-4 w-full" disabled={!reason.trim() || report.isPending}>{t("accountUi.sendReport")}</GlassButton></form></GlassModal>;
}
export function SharePostDialog({ post, open, onClose }: { post: SocialPost; open: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const conversations = useConversations();
  return <GlassModal open={open} onOpenChange={(value) => { if (!value) onClose(); }} title={t("accountUi.chooseConversation")}><div className="max-h-80 space-y-2 overflow-y-auto">{conversations.isPending && <div className="skeleton h-16 rounded-xl" />}{conversations.isError && <p role="alert">{t("accountUi.failed")}</p>}{conversations.data?.length === 0 && <p className="text-muted-foreground">{t("messages.empty")}</p>}{conversations.data?.map((c) => <ShareConversation key={c.id} id={c.id} name={c.peer?.display_name ?? t("nav.messages")} post={post} onClose={onClose} />)}</div></GlassModal>;
}
function ShareConversation({ id, name, post, onClose }: { id: string; name: string; post: SocialPost; onClose: () => void }) {
  const { t } = useTranslation();
  const send = useSendMessage(id);
  return <GlassButton variant="ghost" className="w-full justify-start truncate" disabled={send.isPending} onClick={() => send.mutate({ body: "", postId: post.id }, { onSuccess: () => { glassToast(t("accountUi.saved")); onClose(); }, onError: () => glassToast(t("messages.failed")) })}>{name}</GlassButton>;
}