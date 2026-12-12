import { describe, expect, it } from "vitest";
import { GLASS_ENABLED, GLASS_STRENGTH, validTheme } from "@/lib/appearance";
describe("fixed appearance", () => {
  it("keeps glass enabled", () => expect(GLASS_ENABLED).toBe(true));
  it("uses medium glass strength", () => expect(GLASS_STRENGTH).toBe(50));
  it("accepts all three themes and rejects unknown saved values", () => {
    expect(validTheme("light")).toBe("light"); expect(validTheme("dark")).toBe("dark");
    expect(validTheme("amoled")).toBe("amoled"); expect(validTheme("unknown")).toBe("dark");
  });
});