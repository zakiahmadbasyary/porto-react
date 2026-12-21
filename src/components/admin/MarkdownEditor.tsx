"use client";

import { Eye, Pencil } from "lucide-react";
import { useState } from "react";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import { cn } from "@/lib/utils";

interface MarkdownEditorProps {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  required?: boolean;
  placeholder?: string;
  helperText?: string;
}

export function MarkdownEditor({
  id,
  name,
  label,
  value,
  onChange,
  rows = 6,
  required = false,
  placeholder,
  helperText,
}: MarkdownEditorProps) {
  const [mode, setMode] = useState<"write" | "preview">("write");

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="text-xs font-medium uppercase tracking-[0.16em] text-secondary"
        >
          {label}
          {required ? <span className="ml-1 text-accent">*</span> : null}
        </label>

        <div
          role="group"
          aria-label={`${label} editor mode`}
          className="inline-flex rounded-[6px] border border-border-subtle bg-[#111111] p-0.5"
        >
          <button
            type="button"
            onClick={() => setMode("write")}
            aria-pressed={mode === "write"}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-[4px] px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors",
              mode === "write"
                ? "bg-surface-hover text-accent"
                : "text-muted hover:text-primary"
            )}
          >
            <Pencil className="h-3 w-3" aria-hidden="true" />
            <span>Write</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("preview")}
            aria-pressed={mode === "preview"}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-[4px] px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors",
              mode === "preview"
                ? "bg-surface-hover text-accent"
                : "text-muted hover:text-primary"
            )}
          >
            <Eye className="h-3 w-3" aria-hidden="true" />
            <span>Preview</span>
          </button>
        </div>
      </div>

      {/* Keep hidden input synced when viewing preview so FormData always submits */}
      {mode === "preview" ? <input type="hidden" name={name} value={value} /> : null}

      {mode === "write" ? (
        <textarea
          id={id}
          name={name}
          rows={rows}
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-[6px] border border-border-subtle bg-[#111111] px-4 py-3 text-sm leading-relaxed text-primary placeholder:text-muted focus:border-accent focus:outline-none"
        />
      ) : (
        <div className="min-h-[140px] rounded-[6px] border border-border-subtle bg-[#111111] p-4">
          {value.trim() ? (
            <MarkdownContent content={value} />
          ) : (
            <p className="text-sm text-muted">Nothing to preview yet.</p>
          )}
        </div>
      )}

      {helperText ? (
        <p className="text-xs text-muted">{helperText}</p>
      ) : (
        <p className="text-xs text-muted">
          Supports Markdown (**bold**, - lists, [links](https://...), `code`).
        </p>
      )}
    </div>
  );
}
