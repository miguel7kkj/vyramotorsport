import { describe, expect, it } from "vitest";
import { translationLanguage } from "@/lib/translation";
import { formatVideoTime } from "@/components/vyra/VideoPlayer";

describe("post translation language", () => {
  it("uses the selected VYRA language and falls back to Portuguese", () => {
    expect(translationLanguage("en")).toBe("en");
    expect(translationLanguage("es")).toBe("es");
    expect(translationLanguage("pt-BR")).toBe("pt-BR");
    expect(translationLanguage("fr")).toBe("pt-BR");
  });
});
describe("video time formatting", () => {
  it("formats elapsed time and handles unavailable metadata", () => {
    expect(formatVideoTime(65.8)).toBe("1:05");
    expect(formatVideoTime(600)).toBe("10:00");
    expect(formatVideoTime(Number.NaN)).toBe("0:00");
    expect(formatVideoTime(-1)).toBe("0:00");
  });
});
