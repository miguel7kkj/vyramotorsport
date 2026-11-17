import { z } from "zod";

export type AuthMode = "signin" | "signup" | "forgot";
export type AuthFormValues = { email: string; password: string; username: string; displayName: string };

/** Password recovery only needs an email; sign-in and sign-up still require 6–72 characters. */
export function authSchemaFor(mode: AuthMode) {
  return z.object({
    email: z.string().email(),
    password: mode === "forgot" ? z.string().max(72) : z.string().min(6).max(72),
    username: z.string(),
    displayName: z.string(),
  });
}
