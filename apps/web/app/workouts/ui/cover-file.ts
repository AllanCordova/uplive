export const COVER_MAX_BYTES = 2 * 1024 * 1024;
export const COVER_TYPES = ["image/png", "image/jpeg", "image/webp"] as const;

export function coverFileError(file: File): string | undefined {
  if (!COVER_TYPES.includes(file.type as (typeof COVER_TYPES)[number])) {
    return "Cover must be a PNG, JPEG, or WebP image";
  }
  if (file.size > COVER_MAX_BYTES) return "Cover must be 2 MB or smaller";
}
