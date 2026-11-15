import { Home, Compass, PlusCircle, Bell, User } from "lucide-react";
/** Swipeable tab order; the profile tab depends on the signed-in username. */
export const tabRoutes = (username?: string | null) => ["/paddock", "/explore", "/notifications", ...(username ? [`/u/${username}`] : [])];
export const navItems = [
  { key: "paddock", to: "/paddock", icon: Home },
  { key: "explore", to: "/explore", icon: Compass },
  { key: "create", to: null, icon: PlusCircle },
  { key: "notifications", to: "/notifications", icon: Bell },
  { key: "profile", to: "/u/$username", icon: User },
] as const;
export function activeKey(path: string) {
  if (path.startsWith("/paddock")) return "paddock";
  if (path.startsWith("/explore") || path.startsWith("/modalities")) return "explore";
  if (path.startsWith("/notifications")) return "notifications";
  if (path.startsWith("/u/")) return "profile";
  return "";
}
