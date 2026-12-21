import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const adminInputClass =
  "min-h-[42px] w-full rounded-[6px] border border-border-subtle bg-[#111111] px-3.5 py-2 text-sm text-primary placeholder:text-muted transition-colors focus:border-accent focus:outline-none disabled:opacity-60";

export const adminLabelClass =
  "block text-xs font-medium uppercase tracking-[0.15em] text-secondary";

export function AdminPageHeader({
  indexLabel,
  title,
  description,
  actions,
}: {
  indexLabel: string;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col justify-between gap-4 border-b border-border-subtle pb-6 sm:flex-row sm:items-end">
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">
          {indexLabel}
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl">
          {title}
        </h1>
        <p className="max-w-2xl text-sm text-secondary">{description}</p>
      </div>
      {actions ? <div className="shrink-0">{actions}</div> : null}
    </div>
  );
}

export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const normalized = status.toUpperCase();
  const styles =
    normalized === "PUBLISHED" || normalized === "ACTIVE" || normalized === "READ"
      ? "border-accent/40 bg-accent/10 text-accent"
      : normalized === "UNREAD"
      ? "border-amber-400/50 bg-amber-400/10 text-amber-200"
      : normalized === "DRAFT"
      ? "border-sky-400/40 bg-sky-400/10 text-sky-200"
      : "border-border-subtle bg-[#111111] text-muted";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-[4px] border px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-[0.12em]",
        styles,
        className
      )}
    >
      {status}
    </span>
  );
}
