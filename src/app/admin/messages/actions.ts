"use server";

import { requireAdmin } from "@/lib/auth/admin";
import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/lib/services/admin-cms";
import { revalidatePortfolio } from "@/lib/services/revalidate";
import type { MessageStatusValue } from "@/lib/types/cms";
import { messageStatusSchema } from "@/lib/validations/cms";

export async function updateMessageStatusAction(
  id: string,
  status: MessageStatusValue
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = messageStatusSchema.safeParse({ status });
    if (!parsed.success) {
      return { ok: false, error: "Invalid message status." };
    }

    await prisma.message.update({
      where: { id },
      data: { status: parsed.data.status },
    });

    revalidatePortfolio();
    return { ok: true, message: `Message marked as ${parsed.data.status}.` };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error ? err.message : "Failed to update message status.",
    };
  }
}

export async function deleteMessageAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    await prisma.message.delete({ where: { id } });
    revalidatePortfolio();
    return { ok: true, message: "Message deleted." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete message.",
    };
  }
}
