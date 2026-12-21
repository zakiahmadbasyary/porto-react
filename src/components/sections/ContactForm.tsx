"use client";

import { ArrowUpRight, CheckCircle2, Loader2 } from "lucide-react";
import { useActionState } from "react";
import {
  submitContactMessageAction,
  type ContactFormState,
} from "@/app/contact-actions";

const INITIAL_STATE: ContactFormState = {};

export function ContactForm() {
  const [state, formAction, isPending] = useActionState(
    submitContactMessageAction,
    INITIAL_STATE
  );

  return (
    <form action={formAction} className="space-y-4">
      {state?.error ? (
        <div
          role="alert"
          aria-live="polite"
          className="rounded-[6px] border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
        >
          {state.error}
        </div>
      ) : null}

      {state?.ok && state.message ? (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-2 rounded-[6px] border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-accent"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{state.message}</span>
        </div>
      ) : null}

      {/* Honeypot field hidden from human users */}
      <div className="visually-hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="contact-name"
            className="block text-[11px] font-medium uppercase tracking-[0.16em] text-muted"
          >
            Name
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            disabled={isPending}
            placeholder="Your name"
            className="min-h-[44px] w-full rounded-[6px] border border-border-subtle bg-[#141414] px-3.5 py-2.5 text-sm text-primary placeholder:text-muted focus:border-accent focus:outline-none disabled:opacity-60"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="contact-email"
            className="block text-[11px] font-medium uppercase tracking-[0.16em] text-muted"
          >
            Email
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            disabled={isPending}
            placeholder="you@example.com"
            className="min-h-[44px] w-full rounded-[6px] border border-border-subtle bg-[#141414] px-3.5 py-2.5 text-sm text-primary placeholder:text-muted focus:border-accent focus:outline-none disabled:opacity-60"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="contact-subject"
          className="block text-[11px] font-medium uppercase tracking-[0.16em] text-muted"
        >
          Subject (Optional)
        </label>
        <input
          id="contact-subject"
          name="subject"
          type="text"
          disabled={isPending}
          placeholder="Project inquiry, collaboration, or hello"
          className="min-h-[44px] w-full rounded-[6px] border border-border-subtle bg-[#141414] px-3.5 py-2.5 text-sm text-primary placeholder:text-muted focus:border-accent focus:outline-none disabled:opacity-60"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="contact-body"
          className="block text-[11px] font-medium uppercase tracking-[0.16em] text-muted"
        >
          Message
        </label>
        <textarea
          id="contact-body"
          name="body"
          rows={4}
          required
          disabled={isPending}
          placeholder="Tell me about your idea, dataset, or project..."
          className="w-full rounded-[6px] border border-border-subtle bg-[#141414] px-3.5 py-2.5 text-sm text-primary placeholder:text-muted focus:border-accent focus:outline-none disabled:opacity-60"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="group inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[6px] bg-accent px-6 py-3 text-sm font-semibold text-[#111111] transition-colors hover:bg-[#e3ff73] disabled:opacity-60"
      >
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Sending...</span>
          </>
        ) : (
          <>
            <span>Send Message</span>
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </>
        )}
      </button>
    </form>
  );
}
