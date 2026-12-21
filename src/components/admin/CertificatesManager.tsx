"use client";

import { ArrowUpRight, Plus, Save, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import {
  deleteCertificateAction,
  saveCertificateAction,
  toggleCertificatePublishAction,
} from "@/app/admin/certificates/actions";
import { ActionFeedback } from "@/components/admin/ActionFeedback";
import {
  adminInputClass,
  adminLabelClass,
  AdminPageHeader,
  StatusBadge,
} from "@/components/admin/AdminPrimitives";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";

export interface CertificateRecord {
  id: string;
  title: string;
  issuer: string;
  year: string;
  credentialUrl: string;
  sortOrder: number;
  isPublished: boolean;
}

export function CertificatesManager({ items }: { items: CertificateRecord[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ success?: string; error?: string }>({});
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"ALL" | "PUBLISHED" | "DRAFT">("ALL");
  const [sortBy, setSortBy] = useState<"order" | "year">("order");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [issuer, setIssuer] = useState("");
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [credentialUrl, setCredentialUrl] = useState("");
  const [sortOrder, setSortOrder] = useState(String(items.length + 1));
  const [isPublished, setIsPublished] = useState(true);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setIssuer("");
    setYear(String(new Date().getFullYear()));
    setCredentialUrl("");
    setSortOrder(String(items.length + 1));
    setIsPublished(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback({});
    startTransition(async () => {
      const res = await saveCertificateAction(editingId, {
        title,
        issuer,
        year,
        credentialUrl,
        sortOrder: Number(sortOrder),
        isPublished,
      });
      if (res.ok) {
        setFeedback({ success: res.message });
        resetForm();
        router.refresh();
      } else {
        setFeedback({ error: res.error });
      }
    });
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items
      .filter((item) => {
        if (filter === "PUBLISHED" && !item.isPublished) return false;
        if (filter === "DRAFT" && item.isPublished) return false;
        if (!q) return true;
        return (
          item.title.toLowerCase().includes(q) ||
          item.issuer.toLowerCase().includes(q) ||
          item.year.toLowerCase().includes(q)
        );
      })
      .sort((a, b) =>
        sortBy === "year"
          ? b.year.localeCompare(a.year)
          : a.sortOrder - b.sortOrder
      );
  }, [items, search, filter, sortBy]);

  return (
    <div className="space-y-8">
      <AdminPageHeader
        indexLabel="06 / Certificates"
        title="Certificates & Credentials"
        description="Manage verified credentials, issuers, and verification links."
      />

      <ActionFeedback success={feedback.success} error={feedback.error} />

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-[8px] border border-border-subtle bg-surface p-6"
      >
        <div className="flex items-center justify-between border-b border-border-subtle pb-4">
          <h2 className="font-display text-lg font-semibold text-primary">
            {editingId ? "Edit Certificate" : "Add Certificate"}
          </h2>
          {editingId ? (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs uppercase tracking-[0.14em] text-muted hover:text-primary"
            >
              Cancel Edit
            </button>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5 md:col-span-2">
            <label htmlFor="cert-title" className={adminLabelClass}>
              Certificate Title
            </label>
            <input
              id="cert-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className={adminInputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cert-issuer" className={adminLabelClass}>
              Issuer
            </label>
            <input
              id="cert-issuer"
              value={issuer}
              onChange={(e) => setIssuer(e.target.value)}
              required
              className={adminInputClass}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1.5">
              <label htmlFor="cert-year" className={adminLabelClass}>
                Year
              </label>
              <input
                id="cert-year"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                required
                className={adminInputClass}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="cert-order" className={adminLabelClass}>
                Order
              </label>
              <input
                id="cert-order"
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className={adminInputClass}
              />
            </div>
          </div>

          <div className="space-y-1.5 md:col-span-4">
            <label htmlFor="cert-url" className={adminLabelClass}>
              Credential Verification URL
            </label>
            <input
              id="cert-url"
              type="url"
              value={credentialUrl}
              onChange={(e) => setCredentialUrl(e.target.value)}
              required
              placeholder="https://..."
              className={adminInputClass}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-4">
          <label className="inline-flex items-center gap-2 text-sm text-secondary">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 accent-[#D6FF3F]"
            />
            <span>Published</span>
          </label>

          <button
            type="submit"
            disabled={isPending}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-[6px] bg-accent px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#111111] hover:bg-[#e3ff73] disabled:opacity-60"
          >
            {editingId ? (
              <Save className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Plus className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{editingId ? "Update Certificate" : "Add Certificate"}</span>
          </button>
        </div>
      </form>

      <div className="flex flex-col gap-3 rounded-[6px] border border-border-subtle bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            aria-label="Search certificates"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, issuer, or year..."
            className="min-h-[40px] w-full rounded-[6px] border border-border-subtle bg-[#111111] pl-9 pr-3 text-sm text-primary placeholder:text-muted focus:border-accent focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter certificates"
            value={filter}
            onChange={(e) =>
              setFilter(e.target.value as "ALL" | "PUBLISHED" | "DRAFT")
            }
            className="min-h-[40px] rounded-[6px] border border-border-subtle bg-[#111111] px-3 text-xs font-medium uppercase tracking-[0.12em] text-secondary"
          >
            <option value="ALL">All Status</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
          </select>
          <select
            aria-label="Sort certificates"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "order" | "year")}
            className="min-h-[40px] rounded-[6px] border border-border-subtle bg-[#111111] px-3 text-xs font-medium uppercase tracking-[0.12em] text-secondary"
          >
            <option value="order">Sort: Order</option>
            <option value="year">Sort: Year</option>
          </select>
        </div>
      </div>

      <ul className="divide-y divide-border-subtle rounded-[6px] border border-border-subtle bg-surface">
        {filtered.length === 0 ? (
          <li className="p-8 text-center text-sm text-muted">
            No matching certificates found.
          </li>
        ) : (
          filtered.map((item) => (
            <li
              key={item.id}
              className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-display text-sm font-semibold text-muted">
                    #{item.sortOrder} · {item.year}
                  </span>
                  <StatusBadge
                    status={item.isPublished ? "PUBLISHED" : "DRAFT"}
                  />
                </div>
                <p className="text-base font-medium text-primary">
                  {item.title}
                </p>
                <p className="text-xs uppercase tracking-[0.12em] text-muted">
                  {item.issuer}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={item.credentialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-[6px] border border-border-subtle bg-[#111111] px-3 py-1.5 text-xs font-medium text-secondary hover:text-accent"
                >
                  <span>Verify</span>
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    startTransition(async () => {
                      const res = await toggleCertificatePublishAction(
                        item.id,
                        !item.isPublished
                      );
                      if (res.ok) {
                        setFeedback({ success: res.message });
                        router.refresh();
                      } else {
                        setFeedback({ error: res.error });
                      }
                    })
                  }
                  className="min-h-[36px] rounded-[6px] border border-border-subtle bg-[#111111] px-3 py-1.5 text-xs font-medium text-secondary hover:text-accent"
                >
                  {item.isPublished ? "Unpublish" : "Publish"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(item.id);
                    setTitle(item.title);
                    setIssuer(item.issuer);
                    setYear(item.year);
                    setCredentialUrl(item.credentialUrl);
                    setSortOrder(String(item.sortOrder));
                    setIsPublished(item.isPublished);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="min-h-[36px] rounded-[6px] border border-border-subtle bg-[#111111] px-3 py-1.5 text-xs font-medium text-primary"
                >
                  Edit
                </button>
                <ConfirmDeleteButton
                  itemName={item.title}
                  onConfirm={async () => {
                    const res = await deleteCertificateAction(item.id);
                    if (res.ok) {
                      setFeedback({ success: res.message });
                      router.refresh();
                    } else {
                      setFeedback({ error: res.error });
                    }
                  }}
                />
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
