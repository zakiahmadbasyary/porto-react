"use server";

import { MessageStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { revalidatePortfolio } from "@/lib/services/revalidate";
import { publicContactSchema } from "@/lib/validations/cms";

export interface ContactFormState {
  ok?: boolean;
  message?: string;
  error?: string;
}

export async function submitContactMessageAction(
  _prevState: ContactFormState,
  formData: FormData
): Promise<ContactFormState> {
  const parsed = publicContactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    subject: formData.get("subject"),
    body: formData.get("body"),
    website: formData.get("website"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Please check your input.",
    };
  }

  // Honeypot anti-spam trap: silently accept without writing to DB
  if (parsed.data.website.trim().length > 0) {
    return {
      ok: true,
      message: "Thank you for your message. I'll get back to you soon.",
    };
  }

  try {
    await prisma.message.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        subject: parsed.data.subject ?? null,
        body: parsed.data.body,
        status: MessageStatus.UNREAD,
      },
    });

    revalidatePortfolio();
    return {
      ok: true,
      message: "Message sent! Thanks for reaching out.",
    };
  } catch {
    return {
      ok: false,
      error: "Could not send message right now. Please email me directly.",
    };
  }
}
