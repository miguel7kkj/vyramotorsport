import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { BadgeCheck, Search, ShieldCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { PageHeader } from "@/components/vyra/AppShell";
import { Avatar } from "@/components/vyra/Avatar";
import { GlassButton } from "@/components/glass/GlassButton";
import { glassToast } from "@/components/glass/GlassToast";
import { listAdminProfiles, setProfileVerified } from "@/lib/account.functions";
import { useAdmin } from "@/lib/account";
import { APP_VERSION } from "@/lib/version";

export const Route = createFileRoute("/_authenticated/adminpanel")({
  head: () => ({ meta: [
    { title: "Painel administrativo · VYRA Social" },
    { name: "description", content: "Gestão restrita de verificações de contas da VYRA Social." },
    { property: "og:title", content: "Painel administrativo · VYRA Social" },
    { property: "og:description", content: "Área administrativa restrita da VYRA." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: AdminPanel,
});

function AdminPanel() {
  const { t } = useTranslation();
  const admin = useAdmin();
  const list = useServerFn(listAdminProfiles);
  const verify = useServerFn(setProfileVerified);
  const queryClient = useQueryClient();
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const profiles = useQuery({
    queryKey: ["admin-profiles", search, page], enabled: admin.data === true,
    queryFn: () => list({ data: { query: search, page } }),
  });
  const mutation = useMutation({
    mutationFn: (data: { userId: string; verified: boolean }) => verify({ data }),
    onSuccess: () => { void queryClient.invalidateQueries({ queryKey: ["admin-profiles"] }); void queryClient.invalidateQueries({ queryKey: ["profile"] }); glassToast(t("accountUi.saved")); },
    onError: () => glassToast(t("accountUi.failed")),
  });

  return <><PageHeader title={<span className="flex items-center gap-2"><ShieldCheck className="size-5 text-primary" />{t("accountUi.adminPanel")}</span>} /><div className="space-y-4 p-4">
    {admin.isPending ? <div className="skeleton h-24 rounded-2xl" /> : !admin.data ? <p role="alert" className="rounded-2xl border border-border bg-card p-5">{t("accountUi.denied")}</p> : <>
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">VYRA · {APP_VERSION}</p>
      <form className="flex gap-2" onSubmit={(event) => { event.preventDefault(); setPage(0); setSearch(input.trim()); }}>
        <label className="relative min-w-0 flex-1"><span className="sr-only">{t("accountUi.searchUsers")}</span><Search className="absolute left-3 top-3.5 size-4 text-muted-foreground" /><input value={input} onChange={(event) => setInput(event.target.value)} maxLength={60} placeholder={t("accountUi.searchUsers")} className="h-11 w-full rounded-full border border-border bg-card pl-10 pr-4 text-sm outline-none focus:border-primary" /></label>
        <GlassButton type="submit" variant="primary"><Search className="size-4" /><span className="sr-only">{t("accountUi.searchUsers")}</span></GlassButton>
      </form>
      {profiles.isPending && <div className="space-y-2">{[0, 1, 2].map((item) => <div key={item} className="skeleton h-20 rounded-2xl" />)}</div>}
      {profiles.isError && <p role="alert">{t("accountUi.failed")}</p>}
      {profiles.data?.length === 0 && <p className="py-8 text-center text-muted-foreground">{t("accountUi.emptyUsers")}</p>}
      <div className="space-y-2">{profiles.data?.map((profile) => <article key={profile.id} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
        <Avatar user={{ name: profile.display_name, hue: 27, avatarUrl: profile.avatar_url }} />
        <div className="min-w-0 flex-1"><p className="flex items-center gap-1 font-semibold"><span className="truncate">{profile.display_name}</span>{profile.is_verified && <BadgeCheck className="size-4 shrink-0 text-primary" />}</p><p className="truncate text-sm text-muted-foreground">@{profile.username}</p></div>
        <GlassButton size="sm" variant={profile.is_verified ? "outline" : "primary"} disabled={mutation.isPending} onClick={() => mutation.mutate({ userId: profile.id, verified: !profile.is_verified })}>{profile.is_verified ? t("accountUi.unverify") : t("accountUi.verify")}</GlassButton>
      </article>)}</div>
      <div className="flex justify-between"><GlassButton size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>{t("accountUi.newer")}</GlassButton><GlassButton size="sm" disabled={profiles.data?.length !== 30} onClick={() => setPage(page + 1)}>{t("accountUi.older")}</GlassButton></div>
    </>}
  </div></>;
}
