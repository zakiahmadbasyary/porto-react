import "server-only";
import { prisma } from "@/lib/prisma";
import {
  deletePortfolioMedia,
  getPortfolioMediaPublicUrl,
  PORTFOLIO_MEDIA_BUCKET,
  STORAGE_FOLDERS,
  type AuthorizedAdminActor,
  type StorageFolder,
} from "@/lib/storage";
import { getSupabaseAdminClient } from "@/lib/supabase-admin";
import type { MediaAssetItem } from "@/lib/types/cms";

export type { MediaAssetItem };

export async function getMediaUsageMap(): Promise<Map<string, string[]>> {
  const usage = new Map<string, string[]>();

  const addRef = (storagePath: string | null | undefined, label: string) => {
    if (!storagePath) return;
    const normalized = storagePath.trim().replace(/^\/+/, "");
    if (!normalized) return;
    const existing = usage.get(normalized) ?? [];
    existing.push(label);
    usage.set(normalized, existing);
  };

  const [profiles, portraits, projectImages] = await Promise.all([
    prisma.profile.findMany({ select: { fullName: true, cvPath: true } }),
    prisma.profilePortrait.findMany({
      select: { storagePath: true, caption: true, alt: true },
    }),
    prisma.projectImage.findMany({
      select: {
        storagePath: true,
        project: { select: { title: true } },
      },
    }),
  ]);

  for (const p of profiles) {
    addRef(p.cvPath, `Profile CV (${p.fullName})`);
  }
  for (const portrait of portraits) {
    addRef(
      portrait.storagePath,
      `Profile Portrait (${portrait.caption || portrait.alt})`
    );
  }
  for (const img of projectImages) {
    addRef(img.storagePath, `Project Image (${img.project.title})`);
  }

  return usage;
}

export async function checkMediaUsage(storagePath: string): Promise<string[]> {
  const usageMap = await getMediaUsageMap();
  const normalized = storagePath.trim().replace(/^\/+/, "");
  return usageMap.get(normalized) ?? [];
}

const LIST_PAGE_SIZE = 100;
const MAX_FOLDER_DEPTH = 8;

async function listStoragePrefixRecursively(params: {
  supabase: ReturnType<typeof getSupabaseAdminClient>;
  rootFolder: StorageFolder;
  currentPrefix: string;
  usageMap: Map<string, string[]>;
  items: MediaAssetItem[];
  errors: string[];
  depth?: number;
}): Promise<void> {
  const {
    supabase,
    rootFolder,
    currentPrefix,
    usageMap,
    items,
    errors,
    depth = 0,
  } = params;

  if (depth > MAX_FOLDER_DEPTH) {
    errors.push(`Skipped "${currentPrefix}": maximum folder depth exceeded.`);
    return;
  }

  let offset = 0;

  while (true) {
    const { data, error } = await supabase.storage
      .from(PORTFOLIO_MEDIA_BUCKET)
      .list(currentPrefix, {
        limit: LIST_PAGE_SIZE,
        offset,
        sortBy: { column: "created_at", order: "desc" },
      });

    if (error) {
      errors.push(
        `Could not list bucket folder "${currentPrefix}": ${error.message}`
      );
      return;
    }

    const entries = data ?? [];
    if (entries.length === 0) {
      return;
    }

    for (const entry of entries) {
      const cleanName = entry.name?.trim().replace(/^\/+|\/+$/g, "") ?? "";
      if (!cleanName || cleanName === ".emptyFolderPlaceholder") {
        continue;
      }

      const fullPath = `${currentPrefix}/${cleanName}`;

      // Supabase Storage represents nested folders with id === null
      if (!entry.id) {
        await listStoragePrefixRecursively({
          supabase,
          rootFolder,
          currentPrefix: fullPath,
          usageMap,
          items,
          errors,
          depth: depth + 1,
        });
        continue;
      }

      const metadata = entry.metadata as
        | { mimetype?: string; size?: number }
        | undefined;

      items.push({
        storagePath: fullPath,
        folder: rootFolder,
        name: cleanName,
        publicUrl: getPortfolioMediaPublicUrl(fullPath),
        mimeType: metadata?.mimetype ?? null,
        sizeBytes: typeof metadata?.size === "number" ? metadata.size : null,
        updatedAt: entry.updated_at ?? entry.created_at ?? null,
        inUseBy: usageMap.get(fullPath) ?? [],
      });
    }

    if (entries.length < LIST_PAGE_SIZE) {
      return;
    }

    offset += entries.length;
  }
}

export async function listPortfolioMedia(
  filterFolder?: StorageFolder
): Promise<{ items: MediaAssetItem[]; storageError?: string }> {
  const foldersToList = filterFolder ? [filterFolder] : [...STORAGE_FOLDERS];
  const usageMap = await getMediaUsageMap();
  const items: MediaAssetItem[] = [];
  const errors: string[] = [];

  try {
    const supabase = getSupabaseAdminClient();

    for (const folder of foldersToList) {
      await listStoragePrefixRecursively({
        supabase,
        rootFolder: folder,
        currentPrefix: folder,
        usageMap,
        items,
        errors,
      });
    }

    items.sort((a, b) => {
      const timeA = a.updatedAt ? Date.parse(a.updatedAt) : 0;
      const timeB = b.updatedAt ? Date.parse(b.updatedAt) : 0;
      if (timeB !== timeA) return timeB - timeA;
      return a.storagePath.localeCompare(b.storagePath);
    });

    return {
      items,
      storageError: errors.length > 0 ? errors.join(" | ") : undefined,
    };
  } catch (err) {
    return {
      items,
      storageError:
        err instanceof Error ? err.message : "Failed to connect to Supabase Storage.",
    };
  }
}

export async function deletePortfolioMediaSafely(params: {
  storagePath: string;
  actor: AuthorizedAdminActor;
}): Promise<{ deletedPath: string }> {
  const refs = await checkMediaUsage(params.storagePath);
  if (refs.length > 0) {
    throw new Error(
      `Cannot delete file because it is still referenced by: ${refs.join(", ")}.`
    );
  }

  return deletePortfolioMedia(params);
}
