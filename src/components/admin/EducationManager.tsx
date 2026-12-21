"use client";

import { Plus, Save, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import {
  deleteEducationAction,
  saveEducationAction,
  toggleEducationPublishAction,
} from "@/app/admin/education/actions";
import { ActionFeedback } from "@/components/admin/ActionFeedback";
import {
  adminInputClass,
  adminLabelClass,
  AdminPageHeader,
  StatusBadge,
} from "@/components/admin/AdminPrimitives";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";

export interface EducationRecord {
  id: string;
  degree: string;
  institution: string;
  period: string;
  note: string | null;
  sortOrder: number;
  isPublished: boolean;
}

export function EducationManager({ items }: { items: EducationRecord[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ success?: string; error?: string }>({});
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"ALL" | "PUBLISHED" | "DRAFT">("ALL");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [degree, setDegree] = useState("");
  const [institution, setInstitution] = useState("");
  const [period, setPeriod] = useState("");
  const [note, setNote] = useState("");
  const [sortOrder, setSortOrder] = useState(String(items.length + 1));
  const [isPublished, setIsPublished] = useState(true);

  const resetForm = () => {
    setEditingId(null);
    setDegree("");
    setInstitution("");
    setPeriod("");
    setNote("");
    setSortOrder(String(items.length + 1));
    setIsPublished(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback({});
    startTransition(async () => {
      const res = await saveEducationAction(editingId, {
        degree,
        institution,
        period,
        note,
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
    return items.filter((item) => {
      if (filter === "PUBLISHED" && !item.isPublished) return false;
      if (filter === "DRAFT" && item.isPublished) return false;
      if (!q) return true;
      return (
        item.degree.toLowerCase().includes(q) ||
        item.institution.toLowerCase().includes(q)
      );
    });
  }, [items, search, filter]);

  return (
    <div className="space-y-8">
      <AdminPageHeader
        indexLabel="05 / Education"
        title="Education History"
        description="Manage academic history cards displayed in the About section."
      />

      <ActionFeedback success={feedback.success} error={feedback.error} />

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-[8px] border border-border-subtle bg-surface p-6"
      >
        <div className="flex items-center justify-between border-b border-border-subtle pb-4">
          <h2 className="font-display text-lg font-semibold text-primary">
            {editingId ? "Edit Education" : "Add Education"}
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
          <div className="space-y-1.5">
            <label htmlFor="edu-degree" className={adminLabelClass}>
              Degree / Major
            </label>
            <input
              id="edu-degree"
              value={degree}
              onChange={(e) => setDegree(e.target.value)}
              required
              className={adminInputClass}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="edu-institution" className={adminLabelClass}>
              Institution
            </label>
            <input
              id="edu-institution"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              required
              className={adminInputClass}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="edu-period" className={adminLabelClass}>
              Period
            </label>
            <input
              id="edu-period"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              required
              placeholder="2022 – 2026"
              className={adminInputClass}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="edu-order" className={adminLabelClass}>
              Sort Order
            </label>
            <input
              id="edu-order"
              type="number"
              min={0}
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className={adminInputClass}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="edu-note" className={adminLabelClass}>
            Note (Optional)
          </label>
          <textarea
            id="edu-note"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full rounded-[6px] border border-border-subtle bg-[#111111] px-3.5 py-2.5 text-sm text-primary focus:border-accent focus:outline-none"
          />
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
            <span>{editingId ? "Update Education" : "Add Education"}</span>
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
            aria-label="Search education"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search degree or school..."
            className="min-h-[40px] w-full rounded-[6px] border border-border-subtle bg-[#111111] pl-9 pr-3 text-sm text-primary placeholder:text-muted focus:border-accent focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter education status"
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
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filtered.length === 0 ? (
          <div className="rounded-[6px] border border-border-subtle bg-surface p-8 text-center text-sm text-muted md:col-span-2">
            No education records found.
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-[6px] border border-border-subtle bg-surface p-6"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium uppercase tracking-[0.14em] text-accent">
                    #{item.sortOrder} · {item.period}
                  </span>
                  <StatusBadge
                    status={item.isPublished ? "PUBLISHED" : "DRAFT"}
                  />
                </div>
                <h3 className="font-display text-xl font-semibold text-primary">
                  {item.degree}
                </h3>
                <p className="text-sm font-medium text-secondary">
                  {item.institution}
                </p>
                {item.note ? (
                  <p className="text-xs leading-relaxed text-muted">
                    {item.note}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-border-subtle pt-4">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    startTransition(async () => {
                      const res = await toggleEducationPublishAction(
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
                    setDegree(item.degree);
                    setInstitution(item.institution);
                    setPeriod(item.period);
                    setNote(item.note ?? "");
                    setSortOrder(String(item.sortOrder));
                    setIsPublished(item.isPublished);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="min-h-[36px] rounded-[6px] border border-border-subtle bg-[#111111] px-3 py-1.5 text-xs font-medium text-primary"
                >
                  Edit
                </button>
                <ConfirmDeleteButton
                  itemName={item.degree}
                  onConfirm={async () => {
                    const res = await deleteEducationAction(item.id);
                    if (res.ok) {
                      setFeedback({ success: res.message });
                      router.refresh();
                    } else {
                      setFeedback({ error: res.error });
                    }
                  }}
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
