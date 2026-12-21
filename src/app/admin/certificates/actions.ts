"use server";

import { requireAdmin } from "@/lib/auth/admin";
import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/lib/services/admin-cms";
import { revalidatePortfolio } from "@/lib/services/revalidate";
import { certificateSchema } from "@/lib/validations/cms";

export async function saveCertificateAction(
  id: string | null,
  payload: Record<string, unknown>
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = certificateSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid certificate input.",
      };
    }

    const data = {
      title: parsed.data.title,
      issuer: parsed.data.issuer,
      year: parsed.data.year,
      credentialUrl: parsed.data.credentialUrl,
      sortOrder: parsed.data.sortOrder,
      isPublished: parsed.data.isPublished,
    };

    if (id) {
      await prisma.certificate.update({ where: { id }, data });
    } else {
      await prisma.certificate.create({ data });
    }

    revalidatePortfolio();
    return {
      ok: true,
      message: id ? "Certificate updated." : "Certificate created.",
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save certificate.",
    };
  }
}

export async function toggleCertificatePublishAction(
  id: string,
  isPublished: boolean
): Promise<ActionResult> {
  try {
    await requireAdmin();
    await prisma.certificate.update({
      where: { id },
      data: { isPublished },
    });
    revalidatePortfolio();
    return {
      ok: true,
      message: isPublished ? "Certificate published." : "Certificate hidden.",
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update status.",
    };
  }
}

export async function deleteCertificateAction(
  id: string
): Promise<ActionResult> {
  try {
    await requireAdmin();
    await prisma.certificate.delete({ where: { id } });
    revalidatePortfolio();
    return { ok: true, message: "Certificate deleted." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete certificate.",
    };
  }
}
