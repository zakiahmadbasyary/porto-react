"use client";

import { AlertCircle, CheckCircle2 } from "lucide-react";

interface ActionFeedbackProps {
  success?: string | null;
  error?: string | null;
}

export function ActionFeedback({ success, error }: ActionFeedbackProps) {
  if (!success && !error) return null;

  if (error) {
    return (
      <div
        role="alert"
        aria-live="polite"
        className="flex items-start gap-2.5 rounded-[6px] border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
      >
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
        <span>{error}</span>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-start gap-2.5 rounded-[6px] border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-accent"
    >
      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{success}</span>
    </div>
  );
}
