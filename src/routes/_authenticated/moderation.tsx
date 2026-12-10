import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useTranslation } from "react-i18next";
import { PageHeader } from "@/components/vyra/AppShell";
import { GlassButton } from "@/components/glass/GlassButton";
import { glassToast } from "@/components/glass/GlassToast";
import { listModeration, moderateReport } from "@/lib/account.functions";
import { useStaff } from "@/lib/account";

export const Route = createFileRoute("/_authenticated/moderation")({
  head: () => ({ meta: [{ title: "Moderação · VYRA Social" }, { name: "description", content: "Análise de denúncias e moderação da comunidade VYRA." }, { property: "og:title", content: "Moderação · VYRA Social" }, { property: "og:description", content: "Área restrita de moderação da VYRA." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Moderation,
});
function Moderation() {
  const { t } = useTranslation();
  const [page, setPage] = useState(0);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const staff = useStaff();
  const list = useServerFn(listModeration);
  const action = useServerFn(moderateReport);
  const qc = useQueryClient();
  const reports = useQuery({ queryKey: ["moderation", page], enabled: staff.data === true, queryFn: () => list({ data: { page } }) });
  const mutate = useMutation({ mutationFn: (data: { id: string; action: "dismiss" | "resolve" | "hide" | "suspend"; note: string }) => action({ data }), onSuccess: () => { void qc.invalidateQueries({ queryKey: ["moderation"] }); glassToast(t("accountUi.saved")); }, onError: () => glassToast(t("accountUi.failed")) });
  return <><PageHeader title={t("accountUi.moderation")} /><div className="space-y-4 p-4">
    {staff.isPending ? <div className="skeleton h-20 rounded-xl" /> : !staff.data ? <p role="alert">{t("accountUi.denied")}</p> : <>
      {reports.isError && <p role="alert">{t("accountUi.failed")}</p>}
      {reports.data?.length === 0 && <p className="text-muted-foreground">{t("accountUi.emptyReports")}</p>}
      {reports.data?.map((r) => <article key={r.id} className="space-y-3 rounded-lg border border-border bg-card p-4"><div className="flex justify-between text-xs text-muted-foreground"><time>{new Date(r.created_at).toLocaleDateString()}</time><span>{r.status}</span></div><p className="whitespace-pre-wrap break-words">{r.reason}</p>{r.status === "open" || r.status === "reviewing" ? <><textarea aria-label={t("accountUi.note")} placeholder={t("accountUi.note")} maxLength={1000} value={notes[r.id] ?? ""} onChange={(e) => setNotes({ ...notes, [r.id]: e.target.value })} className="w-full rounded-lg border border-border bg-background p-3 text-sm" /><div className="flex flex-wrap gap-2">{(["dismiss", "resolve", ...(r.post_id ? ["hide"] : []), ...(r.reported_user_id ? ["suspend"] : [])] as ("dismiss" | "resolve" | "hide" | "suspend")[]).map((kind) => <GlassButton key={kind} size="sm" disabled={mutate.isPending} onClick={() => { if ((kind === "hide" || kind === "suspend") && !window.confirm(t(`accountUi.${kind}`))) return; mutate.mutate({ id: r.id, action: kind, note: notes[r.id] ?? "" }); }}>{t(`accountUi.${kind}`)}</GlassButton>)}</div></> : <p className="text-sm text-muted-foreground">{r.resolution_note}</p>}</article>)}
      <div className="flex justify-between"><GlassButton size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>{t("accountUi.newer")}</GlassButton><GlassButton size="sm" disabled={reports.data?.length !== 20} onClick={() => setPage(page + 1)}>{t("accountUi.older")}</GlassButton></div>
    </>}
  </div></>;
}