import { describe, expect, it, vi } from "vitest";
import { completeSignOut } from "@/lib/sign-out";

describe("sign out", () => {
  it("clears protected data before ending the session and navigating", async () => {
    const calls: string[] = [];
    await completeSignOut({ cancel: async () => { calls.push("cancel"); }, clear: () => { calls.push("clear"); }, endSession: async () => { calls.push("session"); return { error: null }; }, reset: () => { calls.push("reset"); }, navigate: async () => { calls.push("login"); } });
    expect(calls).toEqual(["cancel", "clear", "session", "reset", "login"]);
  });
  it("does not pretend the session ended when sign out fails", async () => {
    const navigate = vi.fn();
    await expect(completeSignOut({ cancel: async () => {}, clear: () => {}, endSession: async () => ({ error: new Error("offline") }), reset: vi.fn(), navigate })).rejects.toThrow("offline");
    expect(navigate).not.toHaveBeenCalled();
  });
});