import { describe, expect, it } from "vitest";
import { isValidProfileImage, PROFILE_IMAGE_MAX_BYTES } from "@/lib/profile-media";

describe("profile image rules", () => {
  it("accepts JPG, PNG and WebP images up to 8 MB", () => {
    expect(isValidProfileImage({ type: "image/jpeg", size: PROFILE_IMAGE_MAX_BYTES })).toBe(true);
    expect(isValidProfileImage({ type: "image/png", size: 1024 })).toBe(true);
    expect(isValidProfileImage({ type: "image/webp", size: 1024 })).toBe(true);
  });
  it("rejects videos, empty files and images over 8 MB", () => {
    expect(isValidProfileImage({ type: "video/mp4", size: 1024 })).toBe(false);
    expect(isValidProfileImage({ type: "image/png", size: 0 })).toBe(false);
    expect(isValidProfileImage({ type: "image/png", size: PROFILE_IMAGE_MAX_BYTES + 1 })).toBe(false);
  });
});
