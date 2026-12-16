import { z } from "zod";

// The digest covers JSON.stringify(terms). The notice is versioned separately.
export const TERMS_VERSION =
  "draft-0a3ed2359565f1b42f76677cf2419a6ae3970d531f1f3e9c05ef86a01a20e9d0";
export const PRIVACY_VERSION =
  "draft-fb50f327dbcae187bf435a4d042dfa66cb9fa4603c2bcfd280fe92f34001922a";
export const PREVIEW_PATH = "/preview/";
export const PREVIEW_LOGIN = { to: "/auth", search: { redirect: PREVIEW_PATH } } as const;
export const PAGE_SIZE = 10;
const slug = z
  .string()
  .min(1)
  .max(80)
  .regex(/^[a-z0-9_-]+$/i);
const uuid = z.string().uuid();
const cursor = z.object({ at: z.string().datetime({ offset: true }), id: uuid }).strict();
const command = z.discriminatedUnion("op", [
  z.object({ op: z.literal("status") }).strict(),
  z.object({ op: z.literal("accept"), accepted: z.literal(true) }).strict(),
  z.object({ op: z.literal("categories") }).strict(),
  z.object({ op: z.literal("inbox") }).strict(),
  z
    .object({
      op: z.literal("feed"),
      scope: z.enum(["all", "following", "communities", "saved", "mine"]),
      category: slug.optional(),
      search: z.string().trim().max(80).optional(),
      cursor: cursor.optional(),
    })
    .strict(),
  z.object({ op: z.literal("membership"), category: slug, active: z.boolean() }).strict(),
  z
    .object({
      op: z.literal("react"),
      post: uuid,
      kind: z.enum(["likes", "bookmarks"]),
      active: z.boolean(),
    })
    .strict(),
  z
    .object({
      op: z.literal("publish"),
      body: z.string().trim().min(1).max(500),
      category: slug.optional(),
    })
    .strict(),
]);

// The account is a guard against stale tabs. Only authenticated context determines ownership.
export const previewInput = z
  .object({ account: uuid, version: z.literal(TERMS_VERSION), command })
  .strict();
export type PreviewCommand = z.infer<typeof command>;
export type PreviewRequest = z.infer<typeof previewInput>;
export type FeedCommand = Extract<PreviewCommand, { op: "feed" }>;
export type FeedScope = FeedCommand["scope"];
export type FeedCursor = z.infer<typeof cursor>;
export type PrivateCommand = Exclude<PreviewCommand, { op: "accept" | "status" }>;
