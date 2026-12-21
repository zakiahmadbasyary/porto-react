"use server";

import { requireAdmin } from "@/lib/auth/admin";
import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/lib/services/admin-cms";
import { revalidatePortfolio } from "@/lib/services/revalidate";
import { uploadPortfolioMedia } from "@/lib/storage";
import {
  profilePortraitSchema,
  profileSchema,
} from "@/lib/validations/cms";

export async function upsertProfileAction(
  payload: Record<string, unknown>
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = profileSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid profile input.",
      };
    }

    const existing = await prisma.profile.findFirst({
      orderBy: { createdAt: "asc" },
      select: { id: true },
    });

    if (existing) {
      await prisma.profile.update({
        where: { id: existing.id },
        data: parsed.data,
      });
    } else {
      await prisma.profile.create({ data: parsed.data });
    }

    revalidatePortfolio();
    return { ok: true, message: "Profile updated successfully." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save profile.",
    };
  }
}

export async function uploadProfileCvAction(
  formData: FormData
): Promise<ActionResult<{ storagePath: string }>> {
  try {
    const admin = await requireAdmin();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return { ok: false, error: "Please choose a PDF file to upload." };
    }

    if (file.type !== "application/pdf") {
      return { ok: false, error: "CV upload must be a PDF document." };
    }

    const uploaded = await uploadPortfolioMedia({
      file,
      folder: "documents",
      actor: admin,
    });

    const existing = await prisma.profile.findFirst({
      orderBy: { createdAt: "asc" },
      select: { id: true },
    });

    if (existing) {
      await prisma.profile.update({
        where: { id: existing.id },
        data: { cvPath: uploaded.storagePath },
      });
    }

    revalidatePortfolio();
    return {
      ok: true,
      message: "CV uploaded and linked to profile.",
      data: { storagePath: uploaded.storagePath },
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to upload CV.",
    };
  }
}

export async function createPortraitAction(
  formData: FormData
): Promise<ActionResult> {
  try {
    const admin = await requireAdmin();
    const profile = await prisma.profile.findFirst({
      orderBy: { createdAt: "asc" },
      select: { id: true },
    });

    if (!profile) {
      return { ok: false, error: "Save your main profile before adding portraits." };
    }

    let storagePath = String(formData.get("storagePath") ?? "").trim();
    const file = formData.get("file");

    if (file instanceof File && file.size > 0) {
      const uploaded = await uploadPortfolioMedia({
        file,
        folder: "profile",
        actor: admin,
      });
      storagePath = uploaded.storagePath;
    }

    const parsed = profilePortraitSchema.safeParse({
      storagePath,
      alt: formData.get("alt"),
      caption: formData.get("caption"),
      sortOrder: formData.get("sortOrder"),
    });

    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid portrait input.",
      };
    }

    await prisma.profilePortrait.create({
      data: {
        profileId: profile.id,
        ...parsed.data,
      },
    });

    revalidatePortfolio();
    return { ok: true, message: "Portrait added." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to add portrait.",
    };
  }
}

export async function updatePortraitAction(
  id: string,
  payload: Record<string, unknown>
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = profilePortraitSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid portrait input.",
      };
    }

    await prisma.profilePortrait.update({
      where: { id },
      data: parsed.data,
    });

    revalidatePortfolio();
    return { ok: true, message: "Portrait updated." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update portrait.",
    };
  }
}

export async function deletePortraitAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    await prisma.profilePortrait.delete({ where: { id } });
    revalidatePortfolio();
    return { ok: true, message: "Portrait removed." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to remove portrait.",
    };
  }
}
