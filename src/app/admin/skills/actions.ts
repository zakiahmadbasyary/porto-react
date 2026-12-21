"use server";

import { requireAdmin } from "@/lib/auth/admin";
import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/lib/services/admin-cms";
import { revalidatePortfolio } from "@/lib/services/revalidate";
import type { ContentStatusValue } from "@/lib/types/cms";
import {
  contentStatusSchema,
  skillCategorySchema,
  skillSchema,
} from "@/lib/validations/cms";

export async function saveSkillCategoryAction(
  id: string | null,
  payload: Record<string, unknown>
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = skillCategorySchema.safeParse(payload);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid category input.",
      };
    }

    const data = {
      name: parsed.data.name,
      iconName: parsed.data.iconName ?? null,
      sortOrder: parsed.data.sortOrder,
    };

    if (id) {
      await prisma.skillCategory.update({ where: { id }, data });
    } else {
      await prisma.skillCategory.create({ data });
    }

    revalidatePortfolio();
    return {
      ok: true,
      message: id ? "Skill category updated." : "Skill category created.",
    };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error ? err.message : "Failed to save skill category.",
    };
  }
}

export async function deleteSkillCategoryAction(
  id: string
): Promise<ActionResult> {
  try {
    await requireAdmin();
    await prisma.skillCategory.delete({ where: { id } });
    revalidatePortfolio();
    return { ok: true, message: "Skill category deleted." };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error ? err.message : "Failed to delete skill category.",
    };
  }
}

export async function saveSkillAction(
  id: string | null,
  payload: Record<string, unknown>
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = skillSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid skill input.",
      };
    }

    const data = {
      categoryId: parsed.data.categoryId,
      name: parsed.data.name,
      sortOrder: parsed.data.sortOrder,
      status: parsed.data.status,
    };

    if (id) {
      await prisma.skill.update({ where: { id }, data });
    } else {
      await prisma.skill.create({ data });
    }

    revalidatePortfolio();
    return {
      ok: true,
      message: id ? "Skill updated." : "Skill created.",
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save skill.",
    };
  }
}

export async function updateSkillStatusAction(
  id: string,
  status: ContentStatusValue
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsedStatus = contentStatusSchema.safeParse(status);
    if (!parsedStatus.success) {
      return { ok: false, error: "Invalid skill status." };
    }

    await prisma.skill.update({
      where: { id },
      data: { status: parsedStatus.data },
    });
    revalidatePortfolio();
    return { ok: true, message: `Skill marked as ${parsedStatus.data}.` };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update skill status.",
    };
  }
}

export async function deleteSkillAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    await prisma.skill.delete({ where: { id } });
    revalidatePortfolio();
    return { ok: true, message: "Skill deleted." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete skill.",
    };
  }
}
