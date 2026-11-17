import { describe, expect, it } from "vitest";
import { preferencesPayload } from "@/lib/auth";

describe("account preferences", () => {
  it("persists a newly selected language in the account settings payload", () => {
    expect(preferencesPayload({ language: "en" }).language).toBe("en");
  });

  it("persists a newly selected theme in the account settings payload", () => {
    expect(preferencesPayload({ theme: "light" }).theme).toBe("light");
  });
});
