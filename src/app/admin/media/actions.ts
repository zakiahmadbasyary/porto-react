"use server";

import { requireAdmin } from "@/lib/auth/admin";
import type { ActionResult } from "@/lib/services/admin-cms";
import { deletePortfolioMediaSafely } from "@/lib/services/media-service";
import { revalidatePortfolio } from "@/lib/services/revalidate";
import {
  STORAGE_FOLDERS,
  uploadPortfolioMedia,
  type StorageFolder,
} from "@/lib/storage";

export async function uploadMediaAction(
  formData: FormData
): Promise<ActionResult<{ storagePath: string; publicUrl: string }>> {
  try {
    const admin = await requireAdmin();
    const folder = String(formData.get("folder") ?? "").trim() as StorageFolder;
    const subFolder = String(formData.get("subFolder") ?? "").trim() || undefined;
    const file = formData.get("file");

    if (!(STORAGE_FOLDERS as readonly string[]).includes(folder)) {
      return { ok: false, error: "Invalid destination folder selected." };
    }

    if (!(file instanceof File) || file.size === 0) {
      return { ok: false, error: "Please select a valid file to upload." };
    }

    const uploaded = await uploadPortfolioMedia({
      file,
      folder,
      subFolder,
      actor: admin,
    });

    revalidatePortfolio();
    return {
      ok: true,
      message: `Uploaded ${uploaded.storagePath}`,
      data: {
        storagePath: uploaded.storagePath,
        publicUrl: uploaded.publicUrl,
      },
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to upload media file.",
    };
  }
}

export async function deleteMediaAction(
  storagePath: string
): Promise<ActionResult> {
  try {
    const admin = await requireAdmin();
    const result = await deletePortfolioMediaSafely({
      storagePath,
      actor: admin,
    });

    revalidatePortfolio();
    return {
      ok: true,
      message: `Deleted ${result.deletedPath}`,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete media file.",
    };
  }
}
