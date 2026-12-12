import { describe, expect, it } from "vitest";
import { COVER_MAX_BYTES, coverFileError } from "./cover-file";

function cover(type: string, size: number) {
  return new File([new Uint8Array(size)], "cover", { type });
}

describe("coverFileError", () => {
  it("accepts a PNG within 2 MB", () => {
    expect(coverFileError(cover("image/png", 1024))).toBeUndefined();
  });

  it("rejects a cover larger than 2 MB", () => {
    expect(coverFileError(cover("image/png", COVER_MAX_BYTES + 1))).toBe(
      "Cover must be 2 MB or smaller",
    );
  });

  it("rejects a non-image type", () => {
    expect(coverFileError(cover("text/plain", 32))).toBe(
      "Cover must be a PNG, JPEG, or WebP image",
    );
  });
});
