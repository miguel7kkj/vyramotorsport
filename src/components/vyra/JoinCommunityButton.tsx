import { useTranslation } from "react-i18next";
import { GlassButton } from "@/components/glass/GlassButton";
import { glassToast } from "@/components/glass/GlassToast";
import { useMyModalityMemberships, useToggleModalityMembership } from "@/lib/social";

export function JoinCommunityButton({ slug, className }: { slug: string; className?: string }) {
  const { t } = useTranslation();
  const memberships = useMyModalityMemberships();
  const toggle = useToggleModalityMembership();
  const joined = (memberships.data ?? []).includes(slug);
  return (
    <GlassButton
      variant={joined ? "outline" : "primary"}
      size="sm"
      className={className}
      aria-pressed={joined}
      disabled={memberships.isPending || toggle.isPending}
      onClick={() => toggle.mutate({ slug, on: !joined }, {
        onError: () => glassToast(t("mod.joinFailed")),
      })}
    >
      {joined ? t("mod.leave") : t("mod.join")}
    </GlassButton>
  );
}
