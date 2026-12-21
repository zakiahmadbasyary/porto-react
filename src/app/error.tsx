"use client";

import { RotateCcw } from "lucide-react";
import { Container } from "@/components/layout/Container";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="flex min-h-[75vh] items-center py-32">
      <Container className="space-y-6">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">
          Temporary Connection Issue
        </p>
        <h1 className="type-section font-bold text-primary">
          Could not reach the database right now.
        </h1>
        <p className="max-w-lg text-base text-secondary">
          The Supabase connection timed out briefly. Please retry loading the
          page.
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] bg-accent px-6 py-3 text-sm font-semibold text-[#111111] transition-colors hover:bg-[#e3ff73]"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Try Again</span>
        </button>
      </Container>
    </section>
  );
}
