"use client";

import { CONTENT_STATUS, type ContentStatusValue } from "@/lib/types/cms";
import { Plus, Save, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import {
  deleteSkillAction,
  deleteSkillCategoryAction,
  saveSkillAction,
  saveSkillCategoryAction,
  updateSkillStatusAction,
} from "@/app/admin/skills/actions";
import { ActionFeedback } from "@/components/admin/ActionFeedback";
import {
  adminInputClass,
  adminLabelClass,
  AdminPageHeader,
  StatusBadge,
} from "@/components/admin/AdminPrimitives";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";

export interface SkillItemRecord {
  id: string;
  categoryId: string;
  name: string;
  sortOrder: number;
  status: ContentStatusValue;
}

export interface SkillCategoryRecord {
  id: string;
  name: string;
  iconName: string | null;
  sortOrder: number;
  skills: SkillItemRecord[];
}

export function SkillsManager({
  categories,
}: {
  categories: SkillCategoryRecord[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ success?: string; error?: string }>({});

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | ContentStatusValue>("ALL");

  // Category form
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [catName, setCatName] = useState("");
  const [catIcon, setCatIcon] = useState("Code2");
  const [catOrder, setCatOrder] = useState(String(categories.length + 1));

  // Skill form
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);
  const [skillCatId, setSkillCatId] = useState(categories[0]?.id ?? "");
  const [skillName, setSkillName] = useState("");
  const [skillOrder, setSkillOrder] = useState("1");
  const [skillStatus, setSkillStatus] = useState<ContentStatusValue>(
    CONTENT_STATUS.PUBLISHED
  );

  const resetCatForm = () => {
    setEditingCatId(null);
    setCatName("");
    setCatIcon("Code2");
    setCatOrder(String(categories.length + 1));
  };

  const resetSkillForm = () => {
    setEditingSkillId(null);
    setSkillCatId(categories[0]?.id ?? "");
    setSkillName("");
    setSkillOrder("1");
    setSkillStatus(CONTENT_STATUS.PUBLISHED);
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback({});
    startTransition(async () => {
      const res = await saveSkillCategoryAction(editingCatId, {
        name: catName,
        iconName: catIcon,
        sortOrder: Number(catOrder),
      });
      if (res.ok) {
        setFeedback({ success: res.message });
        resetCatForm();
        router.refresh();
      } else {
        setFeedback({ error: res.error });
      }
    });
  };

  const handleSaveSkill = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback({});
    startTransition(async () => {
      const res = await saveSkillAction(editingSkillId, {
        categoryId: skillCatId,
        name: skillName,
        sortOrder: Number(skillOrder),
        status: skillStatus,
      });
      if (res.ok) {
        setFeedback({ success: res.message });
        resetSkillForm();
        router.refresh();
      } else {
        setFeedback({ error: res.error });
      }
    });
  };

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    return categories
      .filter((cat) => categoryFilter === "ALL" || cat.id === categoryFilter)
      .map((cat) => ({
        ...cat,
        skills: cat.skills.filter((skill) => {
          if (statusFilter !== "ALL" && skill.status !== statusFilter) {
            return false;
          }
          if (!q) return true;
          return (
            skill.name.toLowerCase().includes(q) ||
            cat.name.toLowerCase().includes(q)
          );
        }),
      }));
  }, [categories, search, categoryFilter, statusFilter]);

  return (
    <div className="space-y-8">
      <AdminPageHeader
        indexLabel="03 / Skills & Categories"
        title="Expertise & Technical Stack"
        description="Manage skill categories and individual skills displayed in the Expertise section."
      />

      <ActionFeedback success={feedback.success} error={feedback.error} />

      {/* Forms Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Category Form */}
        <form
          onSubmit={handleSaveCategory}
          className="space-y-4 rounded-[8px] border border-border-subtle bg-surface p-6"
        >
          <div className="flex items-center justify-between border-b border-border-subtle pb-3">
            <h2 className="font-display text-lg font-semibold text-primary">
              {editingCatId ? "Edit Category" : "Add Skill Category"}
            </h2>
            {editingCatId ? (
              <button
                type="button"
                onClick={resetCatForm}
                className="text-xs uppercase tracking-[0.12em] text-muted hover:text-primary"
              >
                Cancel
              </button>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="cat-name" className={adminLabelClass}>
                Category Name
              </label>
              <input
                id="cat-name"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                required
                placeholder="Data Science & AI"
                className={adminInputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="cat-order" className={adminLabelClass}>
                Order
              </label>
              <input
                id="cat-order"
                type="number"
                min={0}
                value={catOrder}
                onChange={(e) => setCatOrder(e.target.value)}
                className={adminInputClass}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cat-icon" className={adminLabelClass}>
              Icon Key
            </label>
            <select
              id="cat-icon"
              value={catIcon}
              onChange={(e) => setCatIcon(e.target.value)}
              className={adminInputClass}
            >
              <option value="Code2">Code2 (Frontend / Dev)</option>
              <option value="Database">Database (Backend / DB)</option>
              <option value="BrainCircuit">BrainCircuit (Data / AI)</option>
            </select>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-[6px] border border-accent/40 bg-accent/15 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-accent hover:bg-accent hover:text-[#111111] disabled:opacity-60"
            >
              {editingCatId ? (
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{editingCatId ? "Update Category" : "Create Category"}</span>
            </button>
          </div>
        </form>

        {/* Skill Form */}
        <form
          onSubmit={handleSaveSkill}
          className="space-y-4 rounded-[8px] border border-border-subtle bg-surface p-6"
        >
          <div className="flex items-center justify-between border-b border-border-subtle pb-3">
            <h2 className="font-display text-lg font-semibold text-primary">
              {editingSkillId ? "Edit Skill" : "Add Skill"}
            </h2>
            {editingSkillId ? (
              <button
                type="button"
                onClick={resetSkillForm}
                className="text-xs uppercase tracking-[0.12em] text-muted hover:text-primary"
              >
                Cancel
              </button>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="skill-cat" className={adminLabelClass}>
                Category
              </label>
              <select
                id="skill-cat"
                value={skillCatId}
                onChange={(e) => setSkillCatId(e.target.value)}
                required
                className={adminInputClass}
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="skill-name" className={adminLabelClass}>
                Skill Name
              </label>
              <input
                id="skill-name"
                value={skillName}
                onChange={(e) => setSkillName(e.target.value)}
                required
                placeholder="TypeScript"
                className={adminInputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="skill-status" className={adminLabelClass}>
                Status
              </label>
              <select
                id="skill-status"
                value={skillStatus}
                onChange={(e) =>
                  setSkillStatus(e.target.value as ContentStatusValue)
                }
                className={adminInputClass}
              >
                <option value={CONTENT_STATUS.PUBLISHED}>PUBLISHED</option>
                <option value={CONTENT_STATUS.DRAFT}>DRAFT</option>
                <option value={CONTENT_STATUS.ARCHIVED}>ARCHIVED</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="skill-order" className={adminLabelClass}>
                Sort Order
              </label>
              <input
                id="skill-order"
                type="number"
                min={0}
                value={skillOrder}
                onChange={(e) => setSkillOrder(e.target.value)}
                className={adminInputClass}
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isPending || categories.length === 0}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-[6px] bg-accent px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#111111] hover:bg-[#e3ff73] disabled:opacity-60"
            >
              {editingSkillId ? (
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{editingSkillId ? "Update Skill" : "Add Skill"}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 rounded-[6px] border border-border-subtle bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            aria-label="Search skills"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search skill or category..."
            className="min-h-[40px] w-full rounded-[6px] border border-border-subtle bg-[#111111] pl-9 pr-3 text-sm text-primary placeholder:text-muted focus:border-accent focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="min-h-[40px] rounded-[6px] border border-border-subtle bg-[#111111] px-3 text-xs font-medium uppercase tracking-[0.12em] text-secondary"
          >
            <option value="ALL">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "ALL" | ContentStatusValue)
            }
            className="min-h-[40px] rounded-[6px] border border-border-subtle bg-[#111111] px-3 text-xs font-medium uppercase tracking-[0.12em] text-secondary"
          >
            <option value="ALL">All Status</option>
            <option value={CONTENT_STATUS.PUBLISHED}>PUBLISHED</option>
            <option value={CONTENT_STATUS.DRAFT}>DRAFT</option>
            <option value={CONTENT_STATUS.ARCHIVED}>ARCHIVED</option>
          </select>
        </div>
      </div>

      {/* Category & Skill Lists */}
      <div className="space-y-6">
        {filteredCategories.map((cat) => (
          <section
            key={cat.id}
            className="rounded-[8px] border border-border-subtle bg-surface p-6"
          >
            <div className="flex flex-col justify-between gap-3 border-b border-border-subtle pb-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-accent">
                  Order #{cat.sortOrder} · Icon: {cat.iconName ?? "Code2"}
                </p>
                <h3 className="font-display text-xl font-semibold text-primary">
                  {cat.name}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingCatId(cat.id);
                    setCatName(cat.name);
                    setCatIcon(cat.iconName ?? "Code2");
                    setCatOrder(String(cat.sortOrder));
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="min-h-[36px] rounded-[6px] border border-border-subtle bg-[#111111] px-3 py-1.5 text-xs font-medium text-primary"
                >
                  Edit Category
                </button>
                <ConfirmDeleteButton
                  itemName={cat.name}
                  description="Deleting this category will also remove all skills inside it."
                  onConfirm={async () => {
                    const res = await deleteSkillCategoryAction(cat.id);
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

            {cat.skills.length === 0 ? (
              <p className="pt-4 text-sm text-muted">
                No skills matching current filter.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-border-subtle/70">
                {cat.skills.map((skill) => (
                  <li
                    key={skill.id}
                    className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-xs text-muted">
                        #{skill.sortOrder}
                      </span>
                      <span className="text-sm font-medium text-primary">
                        {skill.name}
                      </span>
                      <StatusBadge status={skill.status} />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          startTransition(async () => {
                            const nextStatus =
                              skill.status === CONTENT_STATUS.PUBLISHED
                                ? CONTENT_STATUS.DRAFT
                                : CONTENT_STATUS.PUBLISHED;
                            const res = await updateSkillStatusAction(
                              skill.id,
                              nextStatus
                            );
                            if (res.ok) {
                              setFeedback({ success: res.message });
                              router.refresh();
                            } else {
                              setFeedback({ error: res.error });
                            }
                          })
                        }
                        className="min-h-[34px] rounded-[6px] border border-border-subtle bg-[#111111] px-2.5 py-1 text-xs text-secondary hover:text-accent"
                      >
                        {skill.status === CONTENT_STATUS.PUBLISHED
                          ? "Set Draft"
                          : "Publish"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSkillId(skill.id);
                          setSkillCatId(skill.categoryId);
                          setSkillName(skill.name);
                          setSkillOrder(String(skill.sortOrder));
                          setSkillStatus(skill.status);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className="min-h-[34px] rounded-[6px] border border-border-subtle bg-[#111111] px-2.5 py-1 text-xs text-primary"
                      >
                        Edit
                      </button>
                      <ConfirmDeleteButton
                        itemName={skill.name}
                        onConfirm={async () => {
                          const res = await deleteSkillAction(skill.id);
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
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
