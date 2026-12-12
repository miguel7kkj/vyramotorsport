import { describe, expect, it } from "vitest";
import { relativeDate } from "@/lib/relative-date";
const now = Date.parse("2026-12-12T12:00:00Z");
const daysAgo = (days: number) => new Date(now - days * 86400000).toISOString();
describe("compact elapsed dates", () => {
  it("formats seven days as one Portuguese week", () => expect(relativeDate(daysAgo(7), "pt-BR", now)).toBe("1 sem"));
  it("formats seven days as one English week", () => expect(relativeDate(daysAgo(7), "en", now)).toBe("1 w"));
  it("keeps six days in days", () => expect(relativeDate(daysAgo(6), "pt-BR", now)).toBe("6d"));
  it("formats fourteen days as two weeks", () => expect(relativeDate(daysAgo(14), "pt-BR", now)).toBe("2 sem"));
});