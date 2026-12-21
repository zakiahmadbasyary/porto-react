"use server";

import { requireAdmin } from "@/lib/auth/admin";
import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/lib/services/admin-cms";
import { revalidatePortfolio } from "@/lib/services/revalidate";
import { educationSchema } from "@/lib/validations/cms";

export async function saveEducationAction(
  id: string | null,
  payload: Record<string, unknown>
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = educationSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid education input.",
      };
    }

    const data = {
      degree: parsed.data.degree,
      institution: parsed.data.institution,
      period: parsed.data.period,
      note: parsed.data.note ?? null,
      sortOrder: parsed.data.sortOrder,
      isPublished: parsed.data.isPublished,
    };

    if (id) {
      await prisma.education.update({ where: { id }, data });
    } else {
      await prisma.education.create({ data });
    }

    revalidatePortfolio();
    return {
      ok: true,
      message: id ? "Education updated." : "Education created.",
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save education.",
    };
  }
}

export async function toggleEducationPublishAction(
  id: string,
  isPublished: boolean
): Promise<ActionResult> {
  try {
    await requireAdmin();
    await prisma.education.update({
      where: { id },
      data: { isPublished },
    });
    revalidatePortfolio();
    return {
      ok: true,
      message: isPublished ? "Education published." : "Education hidden.",
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update status.",
    };
  }
}

export async function deleteEducationAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    await prisma.education.delete({ where: { id } });
    revalidatePortfolio();
    return { ok: true, message: "Education deleted." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete education.",
    };
  }
}
