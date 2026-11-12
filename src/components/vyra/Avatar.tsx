import type { DemoUser } from "@/data/demo";
export function Avatar({ user, size = 44 }: { user: DemoUser; size?: number }) {
  const initials = user.name.split(" ").map((s) => s[0]).slice(0, 2).join("");
  return (
    <span className="grid shrink-0 place-items-center rounded-full font-semibold text-primary-foreground ring-1 ring-glass-border"
      style={{ width: size, height: size, fontSize: size * 0.36, background: `linear-gradient(140deg, oklch(0.62 0.17 ${user.hue}), oklch(0.38 0.12 ${user.hue + 30}))` }}>
      {initials}
    </span>
  );
}
