"use client";

import {
  CONTENT_STATUS,
  PROJECT_SECTION,
  type ContentStatusValue,
  type ProjectSectionValue,
} from "@/lib/types/cms";
import {
  ArrowUpRight,
  Image as ImageIcon,
  Layers,
  Plus,
  Save,
  Search,
  Star,
  Upload,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import {
  addProjectImageAction,
  deleteProjectAction,
  deleteProjectImageAction,
  deleteTechnologyAction,
  saveProjectAction,
  saveTechnologyAction,
  setProjectCoverImageAction,
  updateProjectStatusAction,
} from "@/app/admin/projects/actions";
import { ActionFeedback } from "@/components/admin/ActionFeedback";
import {
  adminInputClass,
  adminLabelClass,
  AdminPageHeader,
  StatusBadge,
} from "@/components/admin/AdminPrimitives";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { MarkdownEditor } from "@/components/admin/MarkdownEditor";
import { cn } from "@/lib/utils";

export interface TechnologyRecord {
  id: string;
  name: string;
  slug: string;
  category: string | null;
  projectsCount: number;
}

export interface ProjectImageRecord {
  id: string;
  storagePath: string;
  publicUrl: string;
  alt: string;
  caption: string | null;
  isCover: boolean;
  sortOrder: number;
}

export interface ProjectAdminRecord {
  id: string;
  slug: string;
  number: string;
  title: string;
  category: string;
  summary: string;
  overview: string;
  sectionType: ProjectSectionValue;
  layoutSize: string | null;
  role: string | null;
  year: string | null;
  githubUrl: string | null;
  demoUrl: string | null;
  highlights: string[];
  challenges: string | null;
  solutions: string | null;
  outcomes: string | null;
  status: ContentStatusValue;
  featured: boolean;
  sortOrder: number;
  technologyIds: string[];
  technologyNames: string[];
  images: ProjectImageRecord[];
}

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function ProjectsManager({
  projects,
  technologies,
  availableStoragePaths,
}: {
  projects: ProjectAdminRecord[];
  technologies: TechnologyRecord[];
  availableStoragePaths: string[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ success?: string; error?: string }>({});
  const [tab, setTab] = useState<"projects" | "technologies">("projects");

  // Search / Filter / Sort
  const [search, setSearch] = useState("");
  const [sectionFilter, setSectionFilter] = useState<"ALL" | ProjectSectionValue>("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | ContentStatusValue>("ALL");
  const [sortBy, setSortBy] = useState<"order" | "title">("order");

  // Project form state
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [number, setNumber] = useState(
    String(projects.length + 1).padStart(2, "0")
  );
  const [category, setCategory] = useState("");
  const [sectionType, setSectionType] = useState<ProjectSectionValue>(
    PROJECT_SECTION.SELECTED_WORK
  );
  const [layoutSize, setLayoutSize] = useState("standard");
  const [role, setRole] = useState("");
  const [year, setYear] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [demoUrl, setDemoUrl] = useState("");
  const [summary, setSummary] = useState("");
  const [overview, setOverview] = useState("");
  const [highlightsText, setHighlightsText] = useState("");
  const [challenges, setChallenges] = useState("");
  const [solutions, setSolutions] = useState("");
  const [outcomes, setOutcomes] = useState("");
  const [status, setStatus] = useState<ContentStatusValue>(CONTENT_STATUS.DRAFT);
  const [featured, setFeatured] = useState(true);
  const [sortOrder, setSortOrder] = useState(String(projects.length + 1));
  const [selectedTechIds, setSelectedTechIds] = useState<string[]>([]);

  // Gallery / image upload state for currently edited project
  const [newImgPath, setNewImgPath] = useState("");
  const [newImgAlt, setNewImgAlt] = useState("");
  const [newImgCaption, setNewImgCaption] = useState("");
  const [newImgOrder, setNewImgOrder] = useState("1");
  const [newImgIsCover, setNewImgIsCover] = useState(false);
  const [newImgFile, setNewImgFile] = useState<File | null>(null);

  // Technology form state
  const [editingTechId, setEditingTechId] = useState<string | null>(null);
  const [techName, setTechName] = useState("");
  const [techSlug, setTechSlug] = useState("");
  const [techCategory, setTechCategory] = useState("");

  const resetProjectForm = () => {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setNumber(String(projects.length + 1).padStart(2, "0"));
    setCategory("");
    setSectionType(PROJECT_SECTION.SELECTED_WORK);
    setLayoutSize("standard");
    setRole("");
    setYear("");
    setGithubUrl("");
    setDemoUrl("");
    setSummary("");
    setOverview("");
    setHighlightsText("");
    setChallenges("");
    setSolutions("");
    setOutcomes("");
    setStatus(CONTENT_STATUS.DRAFT);
    setFeatured(true);
    setSortOrder(String(projects.length + 1));
    setSelectedTechIds([]);
    setNewImgPath("");
    setNewImgAlt("");
    setNewImgCaption("");
    setNewImgFile(null);
  };

  const openNewProject = () => {
    resetProjectForm();
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openEditProject = (p: ProjectAdminRecord) => {
    setEditingId(p.id);
    setTitle(p.title);
    setSlug(p.slug);
    setNumber(p.number);
    setCategory(p.category);
    setSectionType(p.sectionType);
    setLayoutSize(p.layoutSize ?? "");
    setRole(p.role ?? "");
    setYear(p.year ?? "");
    setGithubUrl(p.githubUrl ?? "");
    setDemoUrl(p.demoUrl ?? "");
    setSummary(p.summary);
    setOverview(p.overview);
    setHighlightsText(p.highlights.join("\n"));
    setChallenges(p.challenges ?? "");
    setSolutions(p.solutions ?? "");
    setOutcomes(p.outcomes ?? "");
    setStatus(p.status);
    setFeatured(p.featured);
    setSortOrder(String(p.sortOrder));
    setSelectedTechIds(p.technologyIds);
    setNewImgOrder(String(p.images.length + 1));
    setNewImgIsCover(p.images.length === 0);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleTechId = (id: string) => {
    setSelectedTechIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSaveProject = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback({});
    startTransition(async () => {
      const res = await saveProjectAction(editingId, {
        slug,
        number,
        title,
        category,
        summary,
        overview,
        sectionType,
        layoutSize,
        role,
        year,
        githubUrl,
        demoUrl,
        highlightsText,
        challenges,
        solutions,
        outcomes,
        status,
        featured,
        sortOrder: Number(sortOrder),
        technologyIds: selectedTechIds,
      });

      if (res.ok && res.data) {
        setFeedback({ success: res.message });
        setEditingId(res.data.id);
        setSlug(res.data.slug);
        router.refresh();
      } else {
        setFeedback({ error: res.error });
      }
    });
  };

  const handleAddProjectImage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    setFeedback({});
    startTransition(async () => {
      const fd = new FormData();
      fd.set("projectId", editingId);
      fd.set("storagePath", newImgPath);
      fd.set("alt", newImgAlt);
      fd.set("caption", newImgCaption);
      fd.set("isCover", String(newImgIsCover));
      fd.set("sortOrder", newImgOrder);
      if (newImgFile) {
        fd.set("file", newImgFile);
      }

      const res = await addProjectImageAction(fd);
      if (res.ok) {
        setNewImgPath("");
        setNewImgAlt("");
        setNewImgCaption("");
        setNewImgFile(null);
        setNewImgIsCover(false);
        setFeedback({ success: res.message });
        router.refresh();
      } else {
        setFeedback({ error: res.error });
      }
    });
  };

  const handleSaveTechnology = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback({});
    startTransition(async () => {
      const res = await saveTechnologyAction(editingTechId, {
        name: techName,
        slug: techSlug,
        category: techCategory,
      });
      if (res.ok) {
        setEditingTechId(null);
        setTechName("");
        setTechSlug("");
        setTechCategory("");
        setFeedback({ success: res.message });
        router.refresh();
      } else {
        setFeedback({ error: res.error });
      }
    });
  };

  const activeEditingProject = useMemo(
    () => projects.find((p) => p.id === editingId) ?? null,
    [projects, editingId]
  );

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects
      .filter((p) => {
        if (sectionFilter !== "ALL" && p.sectionType !== sectionFilter)
          return false;
        if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
        if (!q) return true;
        return (
          p.title.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.technologyNames.some((t) => t.toLowerCase().includes(q))
        );
      })
      .sort((a, b) =>
        sortBy === "title"
          ? a.title.localeCompare(b.title)
          : a.sortOrder - b.sortOrder
      );
  }, [projects, search, sectionFilter, statusFilter, sortBy]);

  return (
    <div className="space-y-8">
      <AdminPageHeader
        indexLabel="02 / Projects & Technologies"
        title="Projects & Case Studies"
        description="Manage Selected Works, Playground items, Markdown case studies, technology relations, and cover/gallery images."
        actions={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setTab("projects")}
              className={cn(
                "min-h-[40px] rounded-[6px] border px-4 py-2 text-xs font-medium uppercase tracking-[0.14em]",
                tab === "projects"
                  ? "border-accent bg-accent text-[#111111]"
                  : "border-border-subtle bg-surface text-secondary hover:text-primary"
              )}
            >
              Projects ({projects.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("technologies")}
              className={cn(
                "min-h-[40px] rounded-[6px] border px-4 py-2 text-xs font-medium uppercase tracking-[0.14em]",
                tab === "technologies"
                  ? "border-accent bg-accent text-[#111111]"
                  : "border-border-subtle bg-surface text-secondary hover:text-primary"
              )}
            >
              Technologies ({technologies.length})
            </button>
            {tab === "projects" ? (
              <button
                type="button"
                onClick={openNewProject}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[6px] border border-accent/50 bg-accent/15 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-accent hover:bg-accent hover:text-[#111111]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>New Project</span>
              </button>
            ) : null}
          </div>
        }
      />

      <ActionFeedback success={feedback.success} error={feedback.error} />

      {tab === "projects" ? (
        <>
          {/* Create / Edit Project Drawer Card */}
          {showForm ? (
            <div className="space-y-8 rounded-[8px] border border-border-subtle bg-surface p-6 sm:p-8">
              <div className="flex items-center justify-between border-b border-border-subtle pb-4">
                <h2 className="font-display text-xl font-semibold text-primary">
                  {editingId ? `Edit Project: ${title}` : "Create New Project"}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    resetProjectForm();
                  }}
                  className="text-xs uppercase tracking-[0.14em] text-muted hover:text-primary"
                >
                  Close Editor
                </button>
              </div>

              <form onSubmit={handleSaveProject} className="space-y-6">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="space-y-1.5 md:col-span-2">
                    <label htmlFor="proj-title" className={adminLabelClass}>
                      Project Title
                    </label>
                    <input
                      id="proj-title"
                      value={title}
                      onChange={(e) => {
                        setTitle(e.target.value);
                        if (!editingId && !slug) {
                          setSlug(toSlug(e.target.value));
                        }
                      }}
                      required
                      className={adminInputClass}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="proj-slug" className={adminLabelClass}>
                      Slug (Unique URL)
                    </label>
                    <input
                      id="proj-slug"
                      value={slug}
                      onChange={(e) => setSlug(e.target.value)}
                      required
                      className={adminInputClass}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="proj-number" className={adminLabelClass}>
                      Display Number
                    </label>
                    <input
                      id="proj-number"
                      value={number}
                      onChange={(e) => setNumber(e.target.value)}
                      required
                      placeholder="01"
                      className={adminInputClass}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="proj-category" className={adminLabelClass}>
                      Category
                    </label>
                    <input
                      id="proj-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      required
                      placeholder="Data Analytics / Visualization"
                      className={adminInputClass}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="proj-section" className={adminLabelClass}>
                      Section
                    </label>
                    <select
                      id="proj-section"
                      value={sectionType}
                      onChange={(e) =>
                        setSectionType(e.target.value as ProjectSectionValue)
                      }
                      className={adminInputClass}
                    >
                      <option value={PROJECT_SECTION.SELECTED_WORK}>
                        SELECTED_WORK
                      </option>
                      <option value={PROJECT_SECTION.PLAYGROUND}>
                        PLAYGROUND
                      </option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="proj-status" className={adminLabelClass}>
                      Status
                    </label>
                    <select
                      id="proj-status"
                      value={status}
                      onChange={(e) =>
                        setStatus(e.target.value as ContentStatusValue)
                      }
                      className={adminInputClass}
                    >
                      <option value={CONTENT_STATUS.DRAFT}>DRAFT</option>
                      <option value={CONTENT_STATUS.PUBLISHED}>PUBLISHED</option>
                      <option value={CONTENT_STATUS.ARCHIVED}>ARCHIVED</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="proj-layout" className={adminLabelClass}>
                      Layout Size
                    </label>
                    <select
                      id="proj-layout"
                      value={layoutSize}
                      onChange={(e) => setLayoutSize(e.target.value)}
                      className={adminInputClass}
                    >
                      <option value="">Default</option>
                      <option value="wide">wide</option>
                      <option value="tall">tall</option>
                      <option value="standard">standard</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="proj-order" className={adminLabelClass}>
                      Sort Order
                    </label>
                    <input
                      id="proj-order"
                      type="number"
                      min={0}
                      value={sortOrder}
                      onChange={(e) => setSortOrder(e.target.value)}
                      className={adminInputClass}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="proj-role" className={adminLabelClass}>
                      Role (Optional)
                    </label>
                    <input
                      id="proj-role"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className={adminInputClass}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="proj-year" className={adminLabelClass}>
                      Year (Optional)
                    </label>
                    <input
                      id="proj-year"
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className={adminInputClass}
                    />
                  </div>

                  <div className="flex items-end pb-2">
                    <label className="inline-flex items-center gap-2 text-sm text-secondary">
                      <input
                        type="checkbox"
                        checked={featured}
                        onChange={(e) => setFeatured(e.target.checked)}
                        className="h-4 w-4 accent-[#D6FF3F]"
                      />
                      <span>Featured on Homepage</span>
                    </label>
                  </div>

                  <div className="space-y-1.5 md:col-span-3">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="space-y-1.5">
                        <label htmlFor="proj-github" className={adminLabelClass}>
                          GitHub URL (Optional)
                        </label>
                        <input
                          id="proj-github"
                          type="url"
                          value={githubUrl}
                          onChange={(e) => setGithubUrl(e.target.value)}
                          placeholder="https://github.com/..."
                          className={adminInputClass}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label htmlFor="proj-demo" className={adminLabelClass}>
                          Live Demo URL (Optional)
                        </label>
                        <input
                          id="proj-demo"
                          type="url"
                          value={demoUrl}
                          onChange={(e) => setDemoUrl(e.target.value)}
                          placeholder="https://..."
                          className={adminInputClass}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="proj-summary" className={adminLabelClass}>
                    Short Summary
                  </label>
                  <textarea
                    id="proj-summary"
                    rows={2}
                    required
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    className="w-full rounded-[6px] border border-border-subtle bg-[#111111] px-3.5 py-2.5 text-sm text-primary focus:border-accent focus:outline-none"
                  />
                </div>

                <MarkdownEditor
                  id="proj-overview"
                  name="overview"
                  label="Overview (Markdown)"
                  value={overview}
                  onChange={setOverview}
                  rows={6}
                  required
                />

                <div className="space-y-1.5">
                  <label htmlFor="proj-highlights" className={adminLabelClass}>
                    Key Highlights / Contributions (one bullet per line)
                  </label>
                  <textarea
                    id="proj-highlights"
                    rows={3}
                    value={highlightsText}
                    onChange={(e) => setHighlightsText(e.target.value)}
                    className="w-full rounded-[6px] border border-border-subtle bg-[#111111] px-3.5 py-2.5 text-sm text-primary focus:border-accent focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                  <MarkdownEditor
                    id="proj-challenges"
                    name="challenges"
                    label="Challenges (Optional)"
                    value={challenges}
                    onChange={setChallenges}
                    rows={4}
                  />
                  <MarkdownEditor
                    id="proj-solutions"
                    name="solutions"
                    label="Solutions (Optional)"
                    value={solutions}
                    onChange={setSolutions}
                    rows={4}
                  />
                  <MarkdownEditor
                    id="proj-outcomes"
                    name="outcomes"
                    label="Outcomes (Optional)"
                    value={outcomes}
                    onChange={setOutcomes}
                    rows={4}
                  />
                </div>

                {/* Technology Relation Multi-Select */}
                <div className="space-y-3 rounded-[6px] border border-border-subtle bg-[#111111] p-4">
                  <p className={adminLabelClass}>
                    Technologies ({selectedTechIds.length} selected)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {technologies.map((tech) => {
                      const checked = selectedTechIds.includes(tech.id);
                      return (
                        <label
                          key={tech.id}
                          className={cn(
                            "inline-flex cursor-pointer items-center gap-2 rounded-[4px] border px-3 py-1.5 text-xs font-medium transition-colors",
                            checked
                              ? "border-accent bg-accent/15 text-accent"
                              : "border-border-subtle bg-surface text-secondary hover:text-primary"
                          )}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleTechId(tech.id)}
                            className="sr-only"
                          />
                          <span>{tech.name}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="flex justify-end gap-3 border-t border-border-subtle pt-5">
                  <button
                    type="submit"
                    disabled={isPending}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] bg-accent px-6 py-2.5 text-sm font-semibold text-[#111111] hover:bg-[#e3ff73] disabled:opacity-60"
                  >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    <span>{editingId ? "Save Changes" : "Create Project"}</span>
                  </button>
                </div>
              </form>

              {/* Project Cover & Gallery Images */}
              {activeEditingProject ? (
                <section className="space-y-5 border-t border-border-subtle pt-8">
                  <div className="flex items-center gap-2">
                    <ImageIcon className="h-5 w-5 text-accent" aria-hidden="true" />
                    <h3 className="font-display text-lg font-semibold text-primary">
                      Project Images ({activeEditingProject.images.length})
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {activeEditingProject.images.map((img) => (
                      <div
                        key={img.id}
                        className="flex flex-col justify-between overflow-hidden rounded-[6px] border border-border-subtle bg-[#111111]"
                      >
                        <div className="relative aspect-[16/10] w-full bg-[#141414]">
                          <Image
                            src={img.publicUrl}
                            alt={img.alt}
                            fill
                            unoptimized
                            sizes="350px"
                            className="object-cover object-top"
                          />
                        </div>
                        <div className="space-y-3 p-4">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs text-muted">
                              Order #{img.sortOrder}
                            </span>
                            {img.isCover ? (
                              <span className="inline-flex items-center gap-1 rounded-[4px] border border-accent/40 bg-accent/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">
                                <Star className="h-3 w-3" aria-hidden="true" />
                                <span>Cover</span>
                              </span>
                            ) : null}
                          </div>
                          <p className="truncate text-xs text-secondary">
                            {img.alt}
                          </p>
                          <div className="flex items-center justify-between gap-2 border-t border-border-subtle pt-3">
                            {!img.isCover ? (
                              <button
                                type="button"
                                disabled={isPending}
                                onClick={() =>
                                  startTransition(async () => {
                                    const res = await setProjectCoverImageAction(
                                      activeEditingProject.id,
                                      img.id
                                    );
                                    if (res.ok) {
                                      setFeedback({ success: res.message });
                                      router.refresh();
                                    } else {
                                      setFeedback({ error: res.error });
                                    }
                                  })
                                }
                                className="rounded-[6px] border border-border-subtle px-2.5 py-1 text-xs text-secondary hover:text-accent"
                              >
                                Set Cover
                              </button>
                            ) : (
                              <span />
                            )}
                            <ConfirmDeleteButton
                              itemName={img.alt}
                              onConfirm={async () => {
                                const res = await deleteProjectImageAction(img.id);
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
                      </div>
                    ))}
                  </div>

                  {/* Add Project Image Form */}
                  <form
                    onSubmit={handleAddProjectImage}
                    className="space-y-4 rounded-[6px] border border-dashed border-border-subtle bg-[#141414] p-5"
                  >
                    <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                      Add Cover or Gallery Image
                    </h4>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                      <div className="space-y-1.5">
                        <label htmlFor="proj-img-file" className={adminLabelClass}>
                          Upload Image (Max 5 MB)
                        </label>
                        <label
                          htmlFor="proj-img-file"
                          className="flex min-h-[42px] cursor-pointer items-center gap-2 rounded-[6px] border border-border-subtle bg-[#111111] px-3 py-2 text-xs text-secondary hover:border-accent/60"
                        >
                          <Upload className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                          <span className="truncate">
                            {newImgFile ? newImgFile.name : "Choose JPEG/PNG/WebP"}
                          </span>
                          <input
                            id="proj-img-file"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="sr-only"
                            onChange={(e) =>
                              setNewImgFile(e.target.files?.[0] ?? null)
                            }
                          />
                        </label>
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor="proj-img-path" className={adminLabelClass}>
                          Or Existing Path
                        </label>
                        <input
                          id="proj-img-path"
                          list="project-storage-paths"
                          value={newImgPath}
                          onChange={(e) => setNewImgPath(e.target.value)}
                          placeholder="projects/... or /images/works/..."
                          className={adminInputClass}
                        />
                        <datalist id="project-storage-paths">
                          {availableStoragePaths.map((path) => (
                            <option key={path} value={path} />
                          ))}
                        </datalist>
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor="proj-img-alt" className={adminLabelClass}>
                          Alt Text
                        </label>
                        <input
                          id="proj-img-alt"
                          required
                          value={newImgAlt}
                          onChange={(e) => setNewImgAlt(e.target.value)}
                          placeholder="Screenshot description"
                          className={adminInputClass}
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <div className="col-span-2 space-y-1.5">
                          <label htmlFor="proj-img-cap" className={adminLabelClass}>
                            Caption
                          </label>
                          <input
                            id="proj-img-cap"
                            value={newImgCaption}
                            onChange={(e) => setNewImgCaption(e.target.value)}
                            className={adminInputClass}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label htmlFor="proj-img-order" className={adminLabelClass}>
                            Order
                          </label>
                          <input
                            id="proj-img-order"
                            type="number"
                            min={0}
                            value={newImgOrder}
                            onChange={(e) => setNewImgOrder(e.target.value)}
                            className={adminInputClass}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label className="inline-flex items-center gap-2 text-sm text-secondary">
                        <input
                          type="checkbox"
                          checked={newImgIsCover}
                          onChange={(e) => setNewImgIsCover(e.target.checked)}
                          className="h-4 w-4 accent-[#D6FF3F]"
                        />
                        <span>Set as Cover Image</span>
                      </label>

                      <button
                        type="submit"
                        disabled={isPending}
                        className="inline-flex min-h-[40px] items-center gap-2 rounded-[6px] bg-accent px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#111111] hover:bg-[#e3ff73] disabled:opacity-60"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Add Image</span>
                      </button>
                    </div>
                  </form>
                </section>
              ) : (
                <p className="text-xs text-muted">
                  Save the project first, then you can attach cover and gallery
                  images.
                </p>
              )}
            </div>
          ) : null}

          {/* Search & Filter Toolbar */}
          <div className="flex flex-col gap-3 rounded-[6px] border border-border-subtle bg-surface p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 lg:max-w-sm">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                aria-label="Search projects"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, slug, category, tech..."
                className="min-h-[40px] w-full rounded-[6px] border border-border-subtle bg-[#111111] pl-9 pr-3 text-sm text-primary placeholder:text-muted focus:border-accent focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <select
                aria-label="Filter by section"
                value={sectionFilter}
                onChange={(e) =>
                  setSectionFilter(e.target.value as "ALL" | ProjectSectionValue)
                }
                className="min-h-[40px] rounded-[6px] border border-border-subtle bg-[#111111] px-3 text-xs font-medium uppercase tracking-[0.12em] text-secondary"
              >
                <option value="ALL">All Sections</option>
                <option value={PROJECT_SECTION.SELECTED_WORK}>Selected Work</option>
                <option value={PROJECT_SECTION.PLAYGROUND}>Playground</option>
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

              <select
                aria-label="Sort projects"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "order" | "title")}
                className="min-h-[40px] rounded-[6px] border border-border-subtle bg-[#111111] px-3 text-xs font-medium uppercase tracking-[0.12em] text-secondary"
              >
                <option value="order">Sort: Order</option>
                <option value="title">Sort: Title</option>
              </select>
            </div>
          </div>

          {/* Projects List */}
          <div className="space-y-4">
            {filteredProjects.length === 0 ? (
              <div className="rounded-[6px] border border-border-subtle bg-surface p-8 text-center text-sm text-muted">
                No matching projects found.
              </div>
            ) : (
              filteredProjects.map((project) => {
                const cover =
                  project.images.find((i) => i.isCover) ?? project.images[0];
                return (
                  <article
                    key={project.id}
                    className="flex flex-col justify-between gap-4 rounded-[6px] border border-border-subtle bg-surface p-5 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-4">
                      <div className="relative hidden h-16 w-24 shrink-0 overflow-hidden rounded-[4px] border border-border-subtle bg-[#111111] sm:block">
                        {cover ? (
                          <Image
                            src={cover.publicUrl}
                            alt={cover.alt}
                            fill
                            unoptimized
                            sizes="100px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-muted">
                            <Layers className="h-4 w-4" aria-hidden="true" />
                          </div>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-sm font-bold text-accent">
                            {project.number}
                          </span>
                          <StatusBadge status={project.status} />
                          <span className="rounded-[4px] border border-border-subtle bg-[#111111] px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-secondary">
                            {project.sectionType === PROJECT_SECTION.SELECTED_WORK
                              ? "Selected Work"
                              : "Playground"}
                          </span>
                        </div>
                        <h3 className="font-display text-lg font-semibold text-primary">
                          {project.title}
                        </h3>
                        <p className="text-xs text-muted">
                          /{project.slug} · {project.technologyNames.join(", ")}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {project.status === CONTENT_STATUS.PUBLISHED ? (
                        <Link
                          href={`/works/${project.slug}`}
                          target="_blank"
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-[6px] border border-border-subtle bg-[#111111] px-3 py-1.5 text-xs text-secondary hover:text-accent"
                        >
                          <span>View</span>
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </Link>
                      ) : null}

                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          startTransition(async () => {
                            const nextStatus =
                              project.status === CONTENT_STATUS.PUBLISHED
                                ? CONTENT_STATUS.DRAFT
                                : CONTENT_STATUS.PUBLISHED;
                            const res = await updateProjectStatusAction(
                              project.id,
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
                        className="min-h-[36px] rounded-[6px] border border-border-subtle bg-[#111111] px-3 py-1.5 text-xs font-medium text-secondary hover:text-accent"
                      >
                        {project.status === CONTENT_STATUS.PUBLISHED
                          ? "Set Draft"
                          : "Publish"}
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditProject(project)}
                        className="min-h-[36px] rounded-[6px] border border-border-subtle bg-[#111111] px-3 py-1.5 text-xs font-medium text-primary hover:border-primary/40"
                      >
                        Edit
                      </button>

                      <ConfirmDeleteButton
                        itemName={project.title}
                        onConfirm={async () => {
                          const res = await deleteProjectAction(project.id);
                          if (res.ok) {
                            if (editingId === project.id) {
                              setShowForm(false);
                              resetProjectForm();
                            }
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
              })
            )}
          </div>
        </>
      ) : (
        /* Technologies Master Tab */
        <div className="space-y-6">
          <form
            onSubmit={handleSaveTechnology}
            className="space-y-4 rounded-[8px] border border-border-subtle bg-surface p-6"
          >
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <h2 className="font-display text-lg font-semibold text-primary">
                {editingTechId ? "Edit Technology" : "Add Technology"}
              </h2>
              {editingTechId ? (
                <button
                  type="button"
                  onClick={() => {
                    setEditingTechId(null);
                    setTechName("");
                    setTechSlug("");
                    setTechCategory("");
                  }}
                  className="text-xs uppercase tracking-[0.12em] text-muted hover:text-primary"
                >
                  Cancel
                </button>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="space-y-1.5">
                <label htmlFor="tech-name" className={adminLabelClass}>
                  Name
                </label>
                <input
                  id="tech-name"
                  value={techName}
                  onChange={(e) => {
                    setTechName(e.target.value);
                    if (!editingTechId) {
                      setTechSlug(toSlug(e.target.value));
                    }
                  }}
                  required
                  placeholder="PostgreSQL"
                  className={adminInputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="tech-slug" className={adminLabelClass}>
                  Slug
                </label>
                <input
                  id="tech-slug"
                  value={techSlug}
                  onChange={(e) => setTechSlug(e.target.value)}
                  placeholder="postgresql"
                  className={adminInputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="tech-cat" className={adminLabelClass}>
                  Category (Optional)
                </label>
                <input
                  id="tech-cat"
                  value={techCategory}
                  onChange={(e) => setTechCategory(e.target.value)}
                  placeholder="Database / Framework / AI"
                  className={adminInputClass}
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isPending}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-[6px] bg-accent px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#111111] hover:bg-[#e3ff73] disabled:opacity-60"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{editingTechId ? "Update Technology" : "Add Technology"}</span>
              </button>
            </div>
          </form>

          <ul className="divide-y divide-border-subtle rounded-[6px] border border-border-subtle bg-surface">
            {technologies.map((tech) => (
              <li
                key={tech.id}
                className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-medium text-primary">{tech.name}</p>
                  <p className="text-xs text-muted">
                    slug: {tech.slug}
                    {tech.category ? ` · ${tech.category}` : ""} · Used in{" "}
                    {tech.projectsCount} project(s)
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTechId(tech.id);
                      setTechName(tech.name);
                      setTechSlug(tech.slug);
                      setTechCategory(tech.category ?? "");
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="min-h-[34px] rounded-[6px] border border-border-subtle bg-[#111111] px-3 py-1 text-xs text-primary"
                  >
                    Edit
                  </button>
                  <ConfirmDeleteButton
                    itemName={tech.name}
                    onConfirm={async () => {
                      const res = await deleteTechnologyAction(tech.id);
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
        </div>
      )}
    </div>
  );
}
