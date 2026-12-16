import { createHash, randomUUID } from "node:crypto";
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { safeAppRedirect } from "@/lib/auth-validation";
import { terms, privacy, sources } from "./legal-data";
import { handlePreview } from "./queries.server";
import {
  previewInput,
  TERMS_VERSION,
  PRIVACY_VERSION,
  PREVIEW_LOGIN,
  PREVIEW_PATH,
  type PreviewCommand,
} from "./contract";

const userId = randomUUID();
const input = (command: PreviewCommand) =>
  ({ account: userId, version: TERMS_VERSION, command }) as const;
const utc = "2026-01-02T11:22:33.000Z";
function fixture(
  options: {
    valid?: boolean;
    receipt?: boolean;
    missing?: boolean;
    suspended?: boolean;
    guest?: boolean;
  } = {},
) {
  let saved = !!options.receipt;
  const calls: string[] = [];
  const getUser = vi.fn(async () => ({
    data: { user: options.valid === false ? null : { id: userId, is_anonymous: !!options.guest } },
    error: null,
  }));
  const upsert = vi.fn(async () => {
    saved = true;
    return { error: options.missing ? {} : null };
  });
  const from = (table: string) => {
    calls.push(table);
    return {
      select() {
        return this;
      },
      eq(column: string, value: unknown) {
        if (column === "user_id" || column === "id") expect(value).toBe(userId);
        if (column === "terms_version") expect(value).toBe(TERMS_VERSION);
        return this;
      },
      upsert,
      async maybeSingle() {
        if (table === "profiles")
          return { data: { is_suspended: !!options.suspended }, error: null };
        return { data: saved ? { accepted_at: utc } : null, error: options.missing ? {} : null };
      },
    };
  };
  return {
    ctx: { userId, supabase: { auth: { getUser }, from } } as unknown as Parameters<
      typeof handlePreview
    >[0],
    calls,
    getUser,
    upsert,
  };
}
beforeEach(() => {
  vi.stubEnv("SUPABASE_URL", "http://127.0.0.1:53631");
});
afterEach(() => {
  vi.unstubAllEnvs();
});
describe("preview legal documents", () => {
  it("keeps separate content identifiers and primary links", () => {
    for (const [text, version] of [
      [terms, TERMS_VERSION],
      [privacy, PRIVACY_VERSION],
    ] as const) {
      expect(version).toBe(
        "draft-" + createHash("sha256").update(JSON.stringify(text)).digest("hex"),
      );
      expect(text.every(([h, b]) => h.length > 0 && b.length > 100)).toBe(true);
    }
    expect(new Set(sources.map(([, url]) => url)).size).toBe(sources.length);
    expect(sources.every(([, href]) => /^https:\/\/[a-z.]+\.gov\.br\//.test(href))).toBe(true);
  });
  it("uses the fixed same-origin login destination", () => {
    expect(PREVIEW_LOGIN.to).toBe("/auth");
    expect(safeAppRedirect(PREVIEW_LOGIN.search.redirect)).toBe(PREVIEW_PATH);
  });
});
describe("preview entry and server access", () => {
  it("validates only an explicit positive decision for this version", () => {
    const yes = input({ op: "accept", accepted: true });
    expect(previewInput.safeParse(yes).success).toBe(true);
    for (const bad of [
      { ...yes, version: "old" },
      { ...yes, accepted_at: utc },
      { ...yes, user_id: randomUUID() },
      { ...yes, command: { op: "accept" } },
      { ...yes, command: { op: "accept", accepted: "true" } },
      { ...yes, command: { op: "accept", accepted: false } },
      { ...yes, command: { op: "accept", accepted: true, marketing: true } },
      { ...yes, command: { op: "status", userId: randomUUID() } },
      { ...yes, command: { op: "publish", body: " " } },
      { ...yes, command: { op: "publish", body: "z".repeat(501) } },
    ])
      expect(previewInput.safeParse(bad).success).toBe(false);
  });
  it("rejects stale tabs before accessing either account", async () => {
    const { ctx, calls, getUser } = fixture({ receipt: true });
    expect(
      await handlePreview(ctx, {
        ...input({ op: "accept", accepted: true }),
        account: randomUUID(),
      }),
    ).toEqual({ kind: "session" });
    expect(calls).toEqual([]);
    expect(getUser).not.toHaveBeenCalled();
  });
  it("rejects expired and anonymous sessions", async () => {
    for (const options of [{ valid: false }, { guest: true }]) {
      const { ctx, calls } = fixture(options);
      expect(await handlePreview(ctx, input({ op: "status" }))).toEqual({ kind: "session" });
      expect(calls).toEqual([]);
    }
  });
  it("checks access before every private operation", async () => {
    const commands: PreviewCommand[] = [
      { op: "feed", scope: "all" },
      { op: "inbox" },
      { op: "categories" },
      { op: "react", kind: "likes", post: randomUUID(), active: true },
      { op: "react", kind: "bookmarks", post: randomUUID(), active: false },
      { op: "membership", category: "f1", active: true },
      { op: "publish", body: "Treino livre" },
    ];
    for (const cmd of commands) {
      const { ctx, calls } = fixture();
      expect(await handlePreview(ctx, input(cmd))).toEqual({ kind: "required" });
      expect(calls).toEqual(["preview_terms_acceptances"]);
    }
  });
  it("keeps the first receipt and leaves account and time to the backend", async () => {
    const { ctx, upsert } = fixture();
    expect(await handlePreview(ctx, input({ op: "status" }))).toEqual({ kind: "required" });
    expect(await handlePreview(ctx, input({ op: "accept", accepted: true }))).toEqual({
      kind: "ready",
      acceptedAt: utc,
    });
    expect(upsert).toHaveBeenCalledWith(
      { terms_version: TERMS_VERSION, accepted: true },
      { onConflict: "user_id,terms_version", ignoreDuplicates: true },
    );
    expect(await handlePreview(ctx, input({ op: "status" }))).toEqual({
      kind: "ready",
      acceptedAt: utc,
    });
    expect(upsert).toHaveBeenCalledTimes(1);
  });
  it("fails closed for a missing schema and suspended profiles", async () => {
    for (const options of [{ missing: true }, { receipt: true, suspended: true }]) {
      const { ctx, calls } = fixture(options);
      expect(await handlePreview(ctx, input({ op: "feed", scope: "all" }))).toEqual({
        kind: "unavailable",
      });
      expect(calls).not.toContain("posts");
    }
  });
  it("keeps drafts disabled in production builds", async () => {
    vi.stubEnv("PROD", true);
    const { ctx, calls } = fixture({ receipt: true });
    expect(await handlePreview(ctx, input({ op: "accept", accepted: true }))).toEqual({
      kind: "review",
    });
    expect(calls).toEqual([]);
  });
  it("refuses draft acceptances with non-local services even in development", async () => {
    vi.stubEnv("SUPABASE_URL", "https://db.example.invalid");
    const { ctx, calls } = fixture();
    expect(await handlePreview(ctx, input({ op: "accept", accepted: true }))).toEqual({
      kind: "review",
    });
    expect(calls).toEqual([]);
  });
});
