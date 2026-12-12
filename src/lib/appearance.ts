export type Theme = "light" | "dark" | "amoled";
export const GLASS_STRENGTH = 50;
export const GLASS_ENABLED = true;
export function validTheme(value: unknown): Theme {
  return value === "light" || value === "amoled" ? value : "dark";
}