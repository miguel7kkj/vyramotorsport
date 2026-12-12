import { useProfileMedia } from "@/lib/profile-media";

type AvatarUser = { name: string; hue: number; avatarUrl?: string | null };
export function Avatar({ user, size = 44 }: { user: AvatarUser; size?: number }) {
  const signedUrl = useProfileMedia(user.avatarUrl);
  const initials = user.name.split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase();
  if (signedUrl) return <img src={signedUrl} alt="" width={size} height={size} loading="lazy" className="shrink-0 rounded-full object-cover ring-1 ring-glass-border" style={{ width: size, height: size }} />;
  return (
    <span className="grid shrink-0 place-items-center rounded-full font-semibold text-primary-foreground ring-1 ring-glass-border"
      style={{ width: size, height: size, fontSize: size * 0.36, background: `linear-gradient(140deg, oklch(0.62 0.17 ${user.hue}), oklch(0.38 0.12 ${user.hue + 30}))` }}>
      {initials}
    </span>
  );
}

export function ProfileCover({ path }: { path: string | null }) {
  const signedUrl = useProfileMedia(path);
  if (signedUrl) return <img src={signedUrl} alt="" width={1600} height={608} className="size-full object-cover" />;
  return <div className="size-full bg-muted" />;
}
