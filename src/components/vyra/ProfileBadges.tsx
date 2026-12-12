import { BadgeCheck, Hammer, Star, UserRound } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { ProfileBadge } from "@/lib/types";
import { cn } from "@/lib/utils";

const order: ProfileBadge[] = ["owner", "developer", "administration", "official"];

export function ProfileBadges({ verified, badges = [], size = "sm" }: { verified: boolean; badges?: ProfileBadge[]; size?: "sm" | "lg" }) {
  const { t } = useTranslation();
  const unique = order.filter((badge) => badges.includes(badge));
  const iconSize = size === "lg" ? "size-7" : "size-5";
  const glyphSize = size === "lg" ? "size-4" : "size-3.5";
  return (
    <span className="inline-flex shrink-0 items-center gap-1">
      {verified && <BadgeCheck role="img" aria-label={t("profile.verified")} className={cn("shrink-0 text-primary", iconSize)} />}
      {unique.map((badge) => {
        const label = t(`badges.${badge}`);
        const className = cn("inline-grid shrink-0 place-items-center rounded-full border", iconSize, badge === "official" ? "border-primary/35 bg-primary/10 text-primary" : "border-badge-gold/35 bg-badge-gold/10 text-badge-gold");
        return (
          <span key={badge} role="img" aria-label={label} title={label} className={className}>
            {badge === "developer" && <Hammer className={glyphSize} />}
            {badge === "administration" && <UserRound className={glyphSize} />}
            {badge === "owner" && <Star className={glyphSize} fill="currentColor" />}
            {badge === "official" && <span className={cn("font-display font-black italic leading-none", size === "lg" ? "text-base" : "text-xs")}>V</span>}
          </span>
        );
      })}
    </span>
  );
}
