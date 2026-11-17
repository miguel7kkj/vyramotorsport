import { describe, expect, it } from "vitest";
import { authSchemaFor } from "@/lib/auth-validation";

const values = { email: "driver@example.com", password: "", username: "", displayName: "" };

describe("authentication validation", () => {
  it("allows password recovery without a password", () => {
    expect(authSchemaFor("forgot").safeParse(values).success).toBe(true);
  });

  it("still requires at least six password characters when signing in", () => {
    expect(authSchemaFor("signin").safeParse({ ...values, password: "12345" }).success).toBe(false);
    expect(authSchemaFor("signin").safeParse({ ...values, password: "123456" }).success).toBe(true);
  });
});
