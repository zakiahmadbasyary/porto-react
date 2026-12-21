import { normalizeSupabaseUrl } from "@/lib/supabase/env";

export const PORTFOLIO_MEDIA_BUCKET = "portfolio-media" as const;

export const STORAGE_FOLDERS = [
  "profile",
  "projects",
  "playground",
  "documents",
  "site",
] as const;

export type StorageFolder = (typeof STORAGE_FOLDERS)[number];

/**
 * Resolves a stored media path to a renderable URL.
 * Supports existing local `/images/...` paths as well as Supabase Storage paths
 * (`profile/...`, `projects/...`, `playground/...`, `documents/...`, `site/...`).
 */
export function getPortfolioMediaPublicUrl(storagePath: string): string {
  const trimmed = storagePath.trim();
  if (!trimmed) {
    throw new Error("Storage path cannot be empty.");
  }

  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://")
  ) {
    return trimmed;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!supabaseUrl) {
    throw new Error("Missing environment variable: NEXT_PUBLIC_SUPABASE_URL");
  }

  const baseUrl = normalizeSupabaseUrl(supabaseUrl);
  const normalizedPath = trimmed
    .replace(/^\/+/, "")
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");

  return `${baseUrl}/storage/v1/object/public/${PORTFOLIO_MEDIA_BUCKET}/${normalizedPath}`;
}
