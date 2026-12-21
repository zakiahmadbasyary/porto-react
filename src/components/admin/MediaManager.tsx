"use client";

import { Check, Copy, FileText, Loader2, Search, Upload } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import {
  deleteMediaAction,
  uploadMediaAction,
} from "@/app/admin/media/actions";
import { ActionFeedback } from "@/components/admin/ActionFeedback";
import {
  adminInputClass,
  adminLabelClass,
  AdminPageHeader,
} from "@/components/admin/AdminPrimitives";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import type { MediaAssetItem } from "@/lib/types/cms";
import { STORAGE_FOLDERS, type StorageFolder } from "@/lib/storage-url";
import { cn } from "@/lib/utils";

export function MediaManager({
  items,
  storageError,
}: {
  items: MediaAssetItem[];
  storageError?: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ success?: string; error?: string }>({});
  const activeError = feedback.error ?? storageError;

  const [activeFolder, setActiveFolder] = useState<"ALL" | StorageFolder>("ALL");
  const [search, setSearch] = useState("");
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  // Upload state
  const [uploadFolder, setUploadFolder] = useState<StorageFolder>("projects");
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) {
      setFeedback({ error: "Please choose a JPEG, PNG, WebP, or PDF file." });
      return;
    }

    if (uploadFile.size > 5 * 1024 * 1024) {
      setFeedback({ error: "File exceeds the 5 MB upload limit." });
      return;
    }

    setFeedback({});
    startTransition(async () => {
      const fd = new FormData();
      fd.set("folder", uploadFolder);
      fd.set("file", uploadFile);

      const res = await uploadMediaAction(fd);
      if (res.ok) {
        setUploadFile(null);
        setFeedback({ success: res.message });
        router.refresh();
      } else {
        setFeedback({ error: res.error });
      }
    });
  };

  const handleCopy = async (storagePath: string) => {
    await navigator.clipboard.writeText(storagePath);
    setCopiedPath(storagePath);
    setTimeout(() => setCopiedPath(null), 1500);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (activeFolder !== "ALL" && item.folder !== activeFolder) return false;
      if (!q) return true;
      return item.storagePath.toLowerCase().includes(q);
    });
  }, [items, activeFolder, search]);

  return (
    <div className="space-y-8">
      <AdminPageHeader
        indexLabel="07 / Media Library"
        title="Supabase Storage"
        description="Upload and manage portfolio-media bucket assets (JPEG, PNG, WebP, PDF up to 5 MB). Files referenced in database records are protected from deletion."
      />

      <ActionFeedback success={feedback.success} error={activeError} />

      {/* Upload Form */}
      <form
        onSubmit={handleUpload}
        className="space-y-4 rounded-[8px] border border-border-subtle bg-surface p-6"
      >
        <h2 className="border-b border-border-subtle pb-3 font-display text-lg font-semibold text-primary">
          Upload to Bucket (portfolio-media)
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:items-end">
          <div className="space-y-1.5">
            <label htmlFor="media-folder" className={adminLabelClass}>
              Destination Folder
            </label>
            <select
              id="media-folder"
              value={uploadFolder}
              onChange={(e) => setUploadFolder(e.target.value as StorageFolder)}
              className={adminInputClass}
            >
              {STORAGE_FOLDERS.map((folder) => (
                <option key={folder} value={folder}>
                  {folder}/
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="media-file" className={adminLabelClass}>
              File (Max 5 MB · JPEG/PNG/WebP/PDF)
            </label>
            <label
              htmlFor="media-file"
              className="flex min-h-[42px] cursor-pointer items-center gap-2 rounded-[6px] border border-border-subtle bg-[#111111] px-3.5 py-2 text-sm text-secondary hover:border-accent/60"
            >
              <Upload className="h-4 w-4 text-accent" aria-hidden="true" />
              <span className="truncate">
                {uploadFile ? uploadFile.name : "Select file..."}
              </span>
              <input
                id="media-file"
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                className="sr-only"
                onChange={(e) => setUploadFile(e.target.files?.[0] ?? null)}
              />
            </label>
          </div>

          <div>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-[6px] bg-accent px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#111111] hover:bg-[#e3ff73] disabled:opacity-60"
            >
              {isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Upload className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{isPending ? "Uploading..." : "Upload File"}</span>
            </button>
          </div>
        </div>
      </form>

      {/* Folder Tabs + Search */}
      <div className="flex flex-col gap-3 rounded-[6px] border border-border-subtle bg-surface p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {(["ALL", ...STORAGE_FOLDERS] as const).map((folder) => {
            const active = activeFolder === folder;
            return (
              <button
                key={folder}
                type="button"
                onClick={() => setActiveFolder(folder)}
                className={cn(
                  "rounded-[6px] border px-3 py-1.5 text-xs font-medium uppercase tracking-[0.12em] transition-colors",
                  active
                    ? "border-accent bg-accent text-[#111111]"
                    : "border-border-subtle bg-[#111111] text-secondary hover:text-primary"
                )}
              >
                {folder === "ALL" ? "All" : `${folder}/`}
              </button>
            );
          })}
        </div>

        <div className="relative lg:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            aria-label="Search media files"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by path..."
            className="min-h-[40px] w-full rounded-[6px] border border-border-subtle bg-[#111111] pl-9 pr-3 text-sm text-primary placeholder:text-muted focus:border-accent focus:outline-none"
          />
        </div>
      </div>

      {/* Assets Grid */}
      {filtered.length === 0 ? (
        storageError && items.length === 0 ? (
          <div className="rounded-[6px] border border-red-500/40 bg-red-500/10 p-10 text-center text-sm text-red-200">
            Could not load files from Supabase bucket{" "}
            <span className="font-semibold">portfolio-media</span>. Check the
            error banner above and verify your Supabase URL and{" "}
            <code className="text-xs">SUPABASE_SERVICE_ROLE_KEY</code>{" "}
            configuration.
          </div>
        ) : (
          <div className="rounded-[6px] border border-border-subtle bg-surface p-10 text-center text-sm text-muted">
            {items.length === 0 ? (
              <>
                No uploaded files found in Supabase bucket{" "}
                <span className="text-primary">portfolio-media</span>. Upload a
                file above to get started.
              </>
            ) : (
              "No files match the selected folder filter or search query."
            )}
          </div>
        )
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const isPdf =
              item.mimeType === "application/pdf" ||
              item.name.toLowerCase().endsWith(".pdf");
            const isInUse = item.inUseBy.length > 0;
            const relativeSubPath = item.storagePath.startsWith(`${item.folder}/`)
              ? item.storagePath.slice(item.folder.length + 1)
              : item.storagePath;

            return (
              <article
                key={item.storagePath}
                className="flex flex-col justify-between overflow-hidden rounded-[6px] border border-border-subtle bg-surface"
              >
                <div>
                  <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden border-b border-border-subtle bg-[#111111]">
                    {isPdf ? (
                      <div className="flex flex-col items-center gap-2 text-secondary">
                        <FileText className="h-10 w-10 text-accent" aria-hidden="true" />
                        <span className="text-xs uppercase tracking-[0.14em]">
                          PDF Document
                        </span>
                      </div>
                    ) : (
                      <Image
                        src={item.publicUrl}
                        alt={item.name}
                        fill
                        unoptimized
                        sizes="400px"
                        className="object-cover"
                      />
                    )}
                  </div>

                  <div className="space-y-2 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-[4px] border border-border-subtle bg-[#111111] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">
                        {item.folder}/
                      </span>
                      {item.sizeBytes ? (
                        <span className="text-xs text-muted">
                          {(item.sizeBytes / 1024).toFixed(1)} KB
                        </span>
                      ) : null}
                    </div>

                    <p
                      title={item.storagePath}
                      className="truncate text-sm font-medium text-primary"
                    >
                      {relativeSubPath}
                    </p>

                    {isInUse ? (
                      <p className="text-xs text-accent">
                        In use: {item.inUseBy.join(", ")}
                      </p>
                    ) : (
                      <p className="text-xs text-muted">Not referenced in DB</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-border-subtle p-4">
                  <button
                    type="button"
                    onClick={() => handleCopy(item.storagePath)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[6px] border border-border-subtle bg-[#111111] px-3 py-1.5 text-xs font-medium text-secondary hover:text-primary"
                  >
                    {copiedPath === item.storagePath ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                        <span className="text-accent">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy Path</span>
                      </>
                    )}
                  </button>

                  <ConfirmDeleteButton
                    itemName={item.storagePath}
                    disabled={isInUse}
                    description={
                      isInUse
                        ? `Cannot delete while referenced by: ${item.inUseBy.join(", ")}.`
                        : "This will permanently delete the file from Supabase Storage."
                    }
                    onConfirm={async () => {
                      const res = await deleteMediaAction(item.storagePath);
                      if (res.ok) {
                        setFeedback({ success: res.message });
                        router.refresh();
                      } else {
                        setFeedback({ error: res.error });
                      }
                    }}
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
