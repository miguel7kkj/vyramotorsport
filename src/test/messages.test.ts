import { describe, expect, it } from "vitest";
import { unreadMessage } from "@/lib/messages";

describe("Unread messages", () => {
  it("counts only messages from another participant after the read time", () => {
    const lastRead = "2026-12-02T09:00:00Z";
    expect(unreadMessage({ sender_id: "other", created_at: "2026-12-02T09:01:00Z" }, "me", lastRead)).toBe(true);
    expect(unreadMessage({ sender_id: "me", created_at: "2026-12-02T09:01:00Z" }, "me", lastRead)).toBe(false);
    expect(unreadMessage({ sender_id: "other", created_at: lastRead }, "me", lastRead)).toBe(false);
  });
});