type AvatarUser = { name: string; hue: number; avatarUrl?: string | null };
export function Avatar({ user, size = 44 }: { user: AvatarUser; size?: number }) {
  const initials = user.name.split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase();
  if (user.avatarUrl) return <img src={user.avatarUrl} alt="" width={size} height={size} loading="lazy" className="shrink-0 rounded-full object-cover ring-1 ring-glass-border" style={{ width: size, height: size }} />;
  return (
    <span className="grid shrink-0 place-items-center rounded-full font-semibold text-primary-foreground ring-1 ring-glass-border"
      style={{ width: size, height: size, fontSize: size * 0.36, background: `linear-gradient(140deg, oklch(0.62 0.17 ${user.hue}), oklch(0.38 0.12 ${user.hue + 30}))` }}>
      {initials}
    </span>
  );
}
