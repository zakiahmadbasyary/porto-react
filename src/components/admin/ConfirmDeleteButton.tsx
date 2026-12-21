"use client";

import { Loader2, Trash2 } from "lucide-react";
import { useId, useRef, useState } from "react";

interface ConfirmDeleteButtonProps {
  itemName: string;
  description?: string;
  onConfirm: () => Promise<void>;
  disabled?: boolean;
  label?: string;
}

export function ConfirmDeleteButton({
  itemName,
  description,
  onConfirm,
  disabled = false,
  label = "Delete",
}: ConfirmDeleteButtonProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [pending, setPending] = useState(false);

  const openModal = () => {
    dialogRef.current?.showModal();
  };

  const closeModal = () => {
    if (!pending) {
      dialogRef.current?.close();
    }
  };

  const handleConfirm = async () => {
    setPending(true);
    try {
      await onConfirm();
      dialogRef.current?.close();
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <button
        type="button"
        disabled={disabled || pending}
        onClick={openModal}
        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[6px] border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-200 transition-colors hover:border-red-400/60 hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{label}</span>
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        className="m-auto w-full max-w-md rounded-[8px] border border-border-subtle bg-surface p-6 text-primary backdrop:bg-black/75 backdrop:backdrop-blur-xs"
      >
        <h3
          id={titleId}
          className="font-display text-xl font-semibold text-primary"
        >
          Delete &ldquo;{itemName}&rdquo;?
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-secondary">
          {description ??
            "This action cannot be undone. The selected record will be permanently removed from the database."}
        </p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            disabled={pending}
            onClick={closeModal}
            className="min-h-[40px] rounded-[6px] border border-border-subtle bg-[#111111] px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-secondary transition-colors hover:text-primary disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={handleConfirm}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-[6px] bg-red-500 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-red-600 disabled:opacity-60"
          >
            {pending ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>Deleting...</span>
              </>
            ) : (
              <span>Confirm Delete</span>
            )}
          </button>
        </div>
      </dialog>
    </>
  );
}
