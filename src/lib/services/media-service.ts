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

export interface MediaAssetItem {
  storagePath: string;
  folder: StorageFolder;
  name: string;
  publicUrl: string;
  mimeType: string | null;
  sizeBytes: number | null;
  updatedAt: string | null;
  inUseBy: string[];
}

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

export async function listPortfolioMedia(
  filterFolder?: StorageFolder
): Promise<{ items: MediaAssetItem[]; storageError?: string }> {
  const foldersToList = filterFolder ? [filterFolder] : [...STORAGE_FOLDERS];
  const usageMap = await getMediaUsageMap();
  const items: MediaAssetItem[] = [];

  try {
    const supabase = getSupabaseAdminClient();

    for (const folder of foldersToList) {
      const { data, error } = await supabase.storage
        .from(PORTFOLIO_MEDIA_BUCKET)
        .list(folder, {
          limit: 100,
          sortBy: { column: "created_at", order: "desc" },
        });

      if (error) {
        return {
          items,
          storageError: `Could not list bucket folder "${folder}": ${error.message}`,
        };
      }

      for (const entry of data ?? []) {
        // Skip virtual folder placeholders
        if (!entry.id || entry.name === ".emptyFolderPlaceholder") continue;
        const storagePath = `${folder}/${entry.name}`;
        const metadata = entry.metadata as
          | { mimetype?: string; size?: number }
          | undefined;

        items.push({
          storagePath,
          folder,
          name: entry.name,
          publicUrl: getPortfolioMediaPublicUrl(storagePath),
          mimeType: metadata?.mimetype ?? null,
          sizeBytes: typeof metadata?.size === "number" ? metadata.size : null,
          updatedAt: entry.updated_at ?? entry.created_at ?? null,
          inUseBy: usageMap.get(storagePath) ?? [],
        });
      }
    }

    return { items };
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
