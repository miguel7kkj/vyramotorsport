import { z } from "zod";

export type AuthMode = "signin" | "signup" | "forgot";
export type AuthFormValues = { email: string; password: string; username: string; displayName: string };

/** Only same-origin absolute paths can be used after authentication. */
export function safeAppRedirect(value: unknown) {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//") && !value.includes("\\") ? value : undefined;
}

/** Password recovery only needs an email; sign-in and sign-up still require 6–72 characters. */
export function authSchemaFor(mode: AuthMode) {
  return z.object({
    email: z.string().email(),
    password: mode === "forgot" ? z.string().max(72) : z.string().min(6).max(72),
    username: z.string(),
    displayName: z.string(),
  });
}
