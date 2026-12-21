"use client";

import { Plus, Save, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import {
  deleteExperienceAction,
  saveExperienceAction,
  toggleExperiencePublishAction,
} from "@/app/admin/experience/actions";
import { ActionFeedback } from "@/components/admin/ActionFeedback";
import {
  adminInputClass,
  adminLabelClass,
  AdminPageHeader,
  StatusBadge,
} from "@/components/admin/AdminPrimitives";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";

export interface ExperienceRecord {
  id: string;
  role: string;
  company: string;
  period: string;
  responsibilities: string[];
  location: string | null;
  employmentType: string | null;
  isCurrent: boolean;
  isPublished: boolean;
  sortOrder: number;
}

export function ExperienceManager({
  items,
}: {
  items: ExperienceRecord[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ success?: string; error?: string }>({});

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"ALL" | "PUBLISHED" | "DRAFT">("ALL");
  const [sortBy, setSortBy] = useState<"order" | "company">("order");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [role, setRole] = useState("");
  const [company, setCompany] = useState("");
  const [period, setPeriod] = useState("");
  const [location, setLocation] = useState("");
  const [employmentType, setEmploymentType] = useState("");
  const [responsibilitiesText, setResponsibilitiesText] = useState("");
  const [sortOrder, setSortOrder] = useState(String(items.length + 1));
  const [isCurrent, setIsCurrent] = useState(false);
  const [isPublished, setIsPublished] = useState(true);

  const resetForm = () => {
    setEditingId(null);
    setRole("");
    setCompany("");
    setPeriod("");
    setLocation("");
    setEmploymentType("");
    setResponsibilitiesText("");
    setSortOrder(String(items.length + 1));
    setIsCurrent(false);
    setIsPublished(true);
  };

  const startEdit = (item: ExperienceRecord) => {
    setEditingId(item.id);
    setRole(item.role);
    setCompany(item.company);
    setPeriod(item.period);
    setLocation(item.location ?? "");
    setEmploymentType(item.employmentType ?? "");
    setResponsibilitiesText(item.responsibilities.join("\n"));
    setSortOrder(String(item.sortOrder));
    setIsCurrent(item.isCurrent);
    setIsPublished(item.isPublished);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback({});
    startTransition(async () => {
      const res = await saveExperienceAction(editingId, {
        role,
        company,
        period,
        location,
        employmentType,
        responsibilitiesText,
        sortOrder: Number(sortOrder),
        isCurrent,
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
          item.role.toLowerCase().includes(q) ||
          item.company.toLowerCase().includes(q) ||
          item.period.toLowerCase().includes(q)
        );
      })
      .sort((a, b) =>
        sortBy === "company"
          ? a.company.localeCompare(b.company)
          : a.sortOrder - b.sortOrder
      );
  }, [items, search, filter, sortBy]);

  return (
    <div className="space-y-8">
      <AdminPageHeader
        indexLabel="04 / Experience"
        title="Work Experience"
        description="Create, edit, publish, and order career timeline entries."
      />

      <ActionFeedback success={feedback.success} error={feedback.error} />

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-[8px] border border-border-subtle bg-surface p-6"
      >
        <div className="flex items-center justify-between border-b border-border-subtle pb-4">
          <h2 className="font-display text-lg font-semibold text-primary">
            {editingId ? "Edit Experience" : "Add Experience"}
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

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="space-y-1.5">
            <label htmlFor="exp-role" className={adminLabelClass}>
              Role
            </label>
            <input
              id="exp-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
              className={adminInputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="exp-company" className={adminLabelClass}>
              Company / Organization
            </label>
            <input
              id="exp-company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              required
              className={adminInputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="exp-period" className={adminLabelClass}>
              Period
            </label>
            <input
              id="exp-period"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              required
              placeholder="June – August 2025"
              className={adminInputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="exp-location" className={adminLabelClass}>
              Location (Optional)
            </label>
            <input
              id="exp-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className={adminInputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="exp-type" className={adminLabelClass}>
              Type (Optional)
            </label>
            <input
              id="exp-type"
              value={employmentType}
              onChange={(e) => setEmploymentType(e.target.value)}
              placeholder="Internship / Full-time"
              className={adminInputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="exp-order" className={adminLabelClass}>
              Sort Order
            </label>
            <input
              id="exp-order"
              type="number"
              min={0}
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className={adminInputClass}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="exp-resp" className={adminLabelClass}>
            Responsibilities (one bullet per line)
          </label>
          <textarea
            id="exp-resp"
            rows={4}
            required
            value={responsibilitiesText}
            onChange={(e) => setResponsibilitiesText(e.target.value)}
            placeholder="Analyzed economic datasets...&#10;Built interactive Tableau dashboard..."
            className="w-full rounded-[6px] border border-border-subtle bg-[#111111] px-3.5 py-2.5 text-sm text-primary placeholder:text-muted focus:border-accent focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-4">
          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2 text-sm text-secondary">
              <input
                type="checkbox"
                checked={isCurrent}
                onChange={(e) => setIsCurrent(e.target.checked)}
                className="h-4 w-4 accent-[#D6FF3F]"
              />
              <span>Current Role</span>
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-secondary">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 accent-[#D6FF3F]"
              />
              <span>Published</span>
            </label>
          </div>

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
            <span>{editingId ? "Update Experience" : "Add Experience"}</span>
          </button>
        </div>
      </form>

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 rounded-[6px] border border-border-subtle bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            aria-label="Search experiences"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search role or company..."
            className="min-h-[40px] w-full rounded-[6px] border border-border-subtle bg-[#111111] pl-9 pr-3 text-sm text-primary placeholder:text-muted focus:border-accent focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by status"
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
            aria-label="Sort experiences"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "order" | "company")}
            className="min-h-[40px] rounded-[6px] border border-border-subtle bg-[#111111] px-3 text-xs font-medium uppercase tracking-[0.12em] text-secondary"
          >
            <option value="order">Sort: Order</option>
            <option value="company">Sort: Company</option>
          </select>
        </div>
      </div>

      {/* List */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="rounded-[6px] border border-border-subtle bg-surface p-8 text-center text-sm text-muted">
            No matching experience records found.
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              className="rounded-[6px] border border-border-subtle bg-surface p-5 sm:p-6"
            >
              <div className="flex flex-col justify-between gap-4 border-b border-border-subtle pb-4 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-xs font-semibold text-muted">
                      #{item.sortOrder}
                    </span>
                    <h3 className="font-display text-lg font-semibold text-primary">
                      {item.role}
                    </h3>
                    <StatusBadge
                      status={item.isPublished ? "PUBLISHED" : "DRAFT"}
                    />
                  </div>
                  <p className="mt-1 text-sm text-secondary">
                    {item.company} · {item.period}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      startTransition(async () => {
                        const res = await toggleExperiencePublishAction(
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
                    className="min-h-[36px] rounded-[6px] border border-border-subtle bg-[#111111] px-3 py-1.5 text-xs font-medium text-secondary hover:border-accent/50 hover:text-accent"
                  >
                    {item.isPublished ? "Unpublish" : "Publish"}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="min-h-[36px] rounded-[6px] border border-border-subtle bg-[#111111] px-3 py-1.5 text-xs font-medium text-primary hover:border-primary/40"
                  >
                    Edit
                  </button>
                  <ConfirmDeleteButton
                    itemName={`${item.role} (${item.company})`}
                    onConfirm={async () => {
                      const res = await deleteExperienceAction(item.id);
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

              <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm text-secondary">
                {item.responsibilities.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
