"use server";

import { requireAdmin } from "@/lib/auth/admin";
import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/lib/services/admin-cms";
import { revalidatePortfolio } from "@/lib/services/revalidate";
import { siteSettingSchema, socialLinkSchema } from "@/lib/validations/cms";

export async function saveSiteSettingAction(
  id: string | null,
  payload: Record<string, unknown>
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = siteSettingSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid setting input.",
      };
    }

    if (id) {
      await prisma.siteSetting.update({
        where: { id },
        data: parsed.data,
      });
    } else {
      await prisma.siteSetting.upsert({
        where: { key: parsed.data.key },
        update: { value: parsed.data.value },
        create: parsed.data,
      });
    }

    revalidatePortfolio();
    return { ok: true, message: "Site setting saved." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save site setting.",
    };
  }
}

export async function deleteSiteSettingAction(
  id: string
): Promise<ActionResult> {
  try {
    await requireAdmin();
    await prisma.siteSetting.delete({ where: { id } });
    revalidatePortfolio();
    return { ok: true, message: "Site setting deleted." };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error ? err.message : "Failed to delete site setting.",
    };
  }
}

export async function saveSocialLinkAction(
  id: string | null,
  payload: Record<string, unknown>
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = socialLinkSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid social link input.",
      };
    }

    const data = {
      platform: parsed.data.platform,
      label: parsed.data.label,
      url: parsed.data.url,
      iconName: parsed.data.iconName ?? null,
      showInHero: parsed.data.showInHero,
      showInContact: parsed.data.showInContact,
      showInFooter: parsed.data.showInFooter,
      sortOrder: parsed.data.sortOrder,
      isActive: parsed.data.isActive,
    };

    if (id) {
      await prisma.socialLink.update({ where: { id }, data });
    } else {
      await prisma.socialLink.create({ data });
    }

    revalidatePortfolio();
    return {
      ok: true,
      message: id ? "Social link updated." : "Social link created.",
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save social link.",
    };
  }
}

export async function toggleSocialLinkActiveAction(
  id: string,
  isActive: boolean
): Promise<ActionResult> {
  try {
    await requireAdmin();
    await prisma.socialLink.update({
      where: { id },
      data: { isActive },
    });
    revalidatePortfolio();
    return {
      ok: true,
      message: isActive ? "Social link activated." : "Social link deactivated.",
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update link.",
    };
  }
}

export async function deleteSocialLinkAction(
  id: string
): Promise<ActionResult> {
  try {
    await requireAdmin();
    await prisma.socialLink.delete({ where: { id } });
    revalidatePortfolio();
    return { ok: true, message: "Social link deleted." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete social link.",
    };
  }
}
