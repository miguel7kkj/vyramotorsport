import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

type Icon = { src: string; sizes: string; type: string; purpose: string };
const manifest = JSON.parse(readFileSync(resolve("public/manifest.webmanifest"), "utf8")) as {
  id: string; start_url: string; scope: string; display: string; icons: Icon[];
};

describe("Home-screen app configuration", () => {
  it("launches the Paddock within the same-origin app scope", () => {
    const origin = "https://vyra.example";
    const launch = new URL(manifest.start_url, origin);
    expect(launch.origin).toBe(origin);
    expect(launch.pathname).toBe("/paddock");
    expect(launch.pathname.startsWith(manifest.scope)).toBe(true);
    expect(manifest.id).toBe("/");
    expect(manifest.display).toBe("standalone");
  });

  it("provides real PNGs at the declared install sizes", () => {
    expect(manifest.icons.map((icon) => icon.sizes)).toEqual(["192x192", "512x512", "512x512"]);
    expect(manifest.icons.some((icon) => icon.purpose === "maskable")).toBe(true);
    for (const icon of manifest.icons) {
      const bytes = readFileSync(resolve("public", icon.src.slice(1)));
      expect(bytes.subarray(1, 4).toString()).toBe("PNG");
      expect(`${bytes.readUInt32BE(16)}x${bytes.readUInt32BE(20)}`).toBe(icon.sizes);
    }
    const appleIcon = readFileSync(resolve("public/icons/vyra-180.png"));
    expect(appleIcon.readUInt32BE(16)).toBe(180);
    expect(appleIcon.readUInt32BE(20)).toBe(180);
  });
});