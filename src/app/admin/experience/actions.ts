"use server";

import type { Prisma } from "@prisma/client";
import { requireAdmin } from "@/lib/auth/admin";
import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/lib/services/admin-cms";
import { revalidatePortfolio } from "@/lib/services/revalidate";
import { experienceSchema, parseBulletLines } from "@/lib/validations/cms";

export async function saveExperienceAction(
  id: string | null,
  payload: Record<string, unknown>
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = experienceSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid experience input.",
      };
    }

    const responsibilities = parseBulletLines(parsed.data.responsibilitiesText);
    if (responsibilities.length === 0) {
      return { ok: false, error: "Provide at least one responsibility line." };
    }

    const data = {
      role: parsed.data.role,
      company: parsed.data.company,
      period: parsed.data.period,
      responsibilities: responsibilities as Prisma.InputJsonValue,
      location: parsed.data.location ?? null,
      employmentType: parsed.data.employmentType ?? null,
      startDate: parsed.data.startDate ?? null,
      endDate: parsed.data.endDate ?? null,
      isCurrent: parsed.data.isCurrent,
      isPublished: parsed.data.isPublished,
      sortOrder: parsed.data.sortOrder,
    };

    if (id) {
      await prisma.experience.update({ where: { id }, data });
    } else {
      await prisma.experience.create({ data });
    }

    revalidatePortfolio();
    return {
      ok: true,
      message: id ? "Experience updated." : "Experience created.",
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save experience.",
    };
  }
}

export async function toggleExperiencePublishAction(
  id: string,
  isPublished: boolean
): Promise<ActionResult> {
  try {
    await requireAdmin();
    await prisma.experience.update({
      where: { id },
      data: { isPublished },
    });
    revalidatePortfolio();
    return {
      ok: true,
      message: isPublished ? "Experience published." : "Experience set to draft.",
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update status.",
    };
  }
}

export async function deleteExperienceAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    await prisma.experience.delete({ where: { id } });
    revalidatePortfolio();
    return { ok: true, message: "Experience deleted." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete experience.",
    };
  }
}
