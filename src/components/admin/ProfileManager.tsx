"use client";

import { FileText, Loader2, Plus, Save, Upload } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  createPortraitAction,
  deletePortraitAction,
  updatePortraitAction,
  uploadProfileCvAction,
  upsertProfileAction,
} from "@/app/admin/profile/actions";
import { ActionFeedback } from "@/components/admin/ActionFeedback";
import {
  adminInputClass,
  adminLabelClass,
  AdminPageHeader,
} from "@/components/admin/AdminPrimitives";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { MarkdownEditor } from "@/components/admin/MarkdownEditor";

export interface PortraitRecord {
  id: string;
  storagePath: string;
  publicUrl: string;
  alt: string;
  caption: string | null;
  sortOrder: number;
}

export interface ProfileRecord {
  id: string;
  wordmark: string;
  fullName: string;
  greetingLabel: string;
  tagline: string;
  supportingTagline: string;
  heroDescription: string;
  identityLabel: string;
  aboutBio: string;
  fieldNoteLabel: string;
  fieldNoteText: string;
  location: string;
  timezone: string;
  status: string;
  email: string;
  cvPath: string | null;
  portraits: PortraitRecord[];
}

export function ProfileManager({
  initialProfile,
  availableStoragePaths,
}: {
  initialProfile: ProfileRecord | null;
  availableStoragePaths: string[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    success?: string;
    error?: string;
  }>({});

  const [wordmark, setWordmark] = useState(initialProfile?.wordmark ?? "ZAKI.AHMAD");
  const [fullName, setFullName] = useState(initialProfile?.fullName ?? "");
  const [greetingLabel, setGreetingLabel] = useState(initialProfile?.greetingLabel ?? "");
  const [tagline, setTagline] = useState(initialProfile?.tagline ?? "");
  const [supportingTagline, setSupportingTagline] = useState(
    initialProfile?.supportingTagline ?? ""
  );
  const [heroDescription, setHeroDescription] = useState(
    initialProfile?.heroDescription ?? ""
  );
  const [identityLabel, setIdentityLabel] = useState(
    initialProfile?.identityLabel ?? ""
  );
  const [aboutBio, setAboutBio] = useState(initialProfile?.aboutBio ?? "");
  const [fieldNoteLabel, setFieldNoteLabel] = useState(
    initialProfile?.fieldNoteLabel ?? "Field Note"
  );
  const [fieldNoteText, setFieldNoteText] = useState(
    initialProfile?.fieldNoteText ?? ""
  );
  const [location, setLocation] = useState(initialProfile?.location ?? "");
  const [timezone, setTimezone] = useState(initialProfile?.timezone ?? "UTC+7");
  const [status, setStatus] = useState(initialProfile?.status ?? "");
  const [email, setEmail] = useState(initialProfile?.email ?? "");
  const [cvPath, setCvPath] = useState(initialProfile?.cvPath ?? "");

  // New portrait form state
  const [newPortraitPath, setNewPortraitPath] = useState("");
  const [newPortraitAlt, setNewPortraitAlt] = useState("");
  const [newPortraitCaption, setNewPortraitCaption] = useState("");
  const [newPortraitOrder, setNewPortraitOrder] = useState(
    String((initialProfile?.portraits.length ?? 0) + 1)
  );
  const [newPortraitFile, setNewPortraitFile] = useState<File | null>(null);
  const [editingPortraitId, setEditingPortraitId] = useState<string | null>(null);
  const [editPortraitForm, setEditPortraitForm] = useState<{
    storagePath: string;
    alt: string;
    caption: string;
    sortOrder: string;
  }>({ storagePath: "", alt: "", caption: "", sortOrder: "0" });

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback({});
    startTransition(async () => {
      const res = await upsertProfileAction({
        wordmark,
        fullName,
        greetingLabel,
        tagline,
        supportingTagline,
        heroDescription,
        identityLabel,
        aboutBio,
        fieldNoteLabel,
        fieldNoteText,
        location,
        timezone,
        status,
        email,
        cvPath,
      });
      if (res.ok) {
        setFeedback({ success: res.message });
        router.refresh();
      } else {
        setFeedback({ error: res.error });
      }
    });
  };

  const handleUploadCv = (file: File | null) => {
    if (!file) return;
    setFeedback({});
    startTransition(async () => {
      const fd = new FormData();
      fd.set("file", file);
      const res = await uploadProfileCvAction(fd);
      if (res.ok && res.data) {
        setCvPath(res.data.storagePath);
        setFeedback({ success: res.message });
        router.refresh();
      } else {
        setFeedback({ error: res.error });
      }
    });
  };

  const handleAddPortrait = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback({});
    startTransition(async () => {
      const fd = new FormData();
      fd.set("storagePath", newPortraitPath);
      fd.set("alt", newPortraitAlt);
      fd.set("caption", newPortraitCaption);
      fd.set("sortOrder", newPortraitOrder);
      if (newPortraitFile) {
        fd.set("file", newPortraitFile);
      }
      const res = await createPortraitAction(fd);
      if (res.ok) {
        setNewPortraitPath("");
        setNewPortraitAlt("");
        setNewPortraitCaption("");
        setNewPortraitFile(null);
        setNewPortraitOrder(String((initialProfile?.portraits.length ?? 0) + 2));
        setFeedback({ success: res.message });
        router.refresh();
      } else {
        setFeedback({ error: res.error });
      }
    });
  };

  const handleSavePortraitEdit = (id: string) => {
    setFeedback({});
    startTransition(async () => {
      const res = await updatePortraitAction(id, {
        storagePath: editPortraitForm.storagePath,
        alt: editPortraitForm.alt,
        caption: editPortraitForm.caption,
        sortOrder: Number(editPortraitForm.sortOrder),
      });
      if (res.ok) {
        setEditingPortraitId(null);
        setFeedback({ success: res.message });
        router.refresh();
      } else {
        setFeedback({ error: res.error });
      }
    });
  };

  return (
    <div className="space-y-10">
      <AdminPageHeader
        indexLabel="01 / Profile & Portraits"
        title="Profile & Personal Identity"
        description="Edit your hero copy, About Markdown bio, contact metadata, CV document, and portrait gallery."
      />

      <ActionFeedback success={feedback.success} error={feedback.error} />

      {/* Main Profile Form */}
      <form
        onSubmit={handleSaveProfile}
        className="space-y-6 rounded-[8px] border border-border-subtle bg-surface p-6 sm:p-8"
      >
        <h2 className="border-b border-border-subtle pb-4 font-display text-xl font-semibold text-primary">
          Primary Profile
        </h2>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="profile-wordmark" className={adminLabelClass}>
              Wordmark
            </label>
            <input
              id="profile-wordmark"
              value={wordmark}
              onChange={(e) => setWordmark(e.target.value)}
              required
              className={adminInputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="profile-fullName" className={adminLabelClass}>
              Full Name
            </label>
            <input
              id="profile-fullName"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className={adminInputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="profile-greeting" className={adminLabelClass}>
              Hero Greeting Label
            </label>
            <input
              id="profile-greeting"
              value={greetingLabel}
              onChange={(e) => setGreetingLabel(e.target.value)}
              required
              className={adminInputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="profile-identity" className={adminLabelClass}>
              Identity Label
            </label>
            <input
              id="profile-identity"
              value={identityLabel}
              onChange={(e) => setIdentityLabel(e.target.value)}
              required
              className={adminInputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="profile-tagline" className={adminLabelClass}>
              Hero Tagline
            </label>
            <input
              id="profile-tagline"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              required
              className={adminInputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="profile-supporting" className={adminLabelClass}>
              Supporting Tagline
            </label>
            <input
              id="profile-supporting"
              value={supportingTagline}
              onChange={(e) => setSupportingTagline(e.target.value)}
              required
              className={adminInputClass}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="profile-hero-desc" className={adminLabelClass}>
            Hero Description
          </label>
          <textarea
            id="profile-hero-desc"
            rows={3}
            value={heroDescription}
            onChange={(e) => setHeroDescription(e.target.value)}
            required
            className="w-full rounded-[6px] border border-border-subtle bg-[#111111] px-3.5 py-2.5 text-sm text-primary focus:border-accent focus:outline-none"
          />
        </div>

        <MarkdownEditor
          id="profile-aboutBio"
          name="aboutBio"
          label="About Bio (Markdown)"
          value={aboutBio}
          onChange={setAboutBio}
          rows={8}
          required
        />

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="profile-fieldLabel" className={adminLabelClass}>
              Field Note Label
            </label>
            <input
              id="profile-fieldLabel"
              value={fieldNoteLabel}
              onChange={(e) => setFieldNoteLabel(e.target.value)}
              required
              className={adminInputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="profile-status" className={adminLabelClass}>
              Navbar Status Badge
            </label>
            <input
              id="profile-status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              required
              className={adminInputClass}
            />
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <label htmlFor="profile-fieldText" className={adminLabelClass}>
              Field Note Text
            </label>
            <input
              id="profile-fieldText"
              value={fieldNoteText}
              onChange={(e) => setFieldNoteText(e.target.value)}
              required
              className={adminInputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="profile-location" className={adminLabelClass}>
              Location
            </label>
            <input
              id="profile-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
              className={adminInputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="profile-timezone" className={adminLabelClass}>
              Timezone
            </label>
            <input
              id="profile-timezone"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              required
              className={adminInputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="profile-email" className={adminLabelClass}>
              Contact Email
            </label>
            <input
              id="profile-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className={adminInputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="profile-cvPath" className={adminLabelClass}>
              CV URL or Storage Path
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="profile-cvPath"
                value={cvPath}
                onChange={(e) => setCvPath(e.target.value)}
                placeholder="https://... or documents/..."
                className={adminInputClass}
              />
              <label className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[6px] border border-border-subtle bg-[#111111] px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-secondary transition-colors hover:border-accent/60 hover:text-accent">
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Upload PDF</span>
                <input
                  type="file"
                  accept="application/pdf"
                  className="sr-only"
                  disabled={isPending}
                  onChange={(e) => handleUploadCv(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>
          </div>
        </div>

        <div className="flex justify-end border-t border-border-subtle pt-5">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] bg-accent px-6 py-2.5 text-sm font-semibold text-[#111111] transition-colors hover:bg-[#e3ff73] disabled:opacity-60"
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            <span>Save Profile</span>
          </button>
        </div>
      </form>

      {/* Profile Portraits CRUD */}
      <section className="space-y-6 rounded-[8px] border border-border-subtle bg-surface p-6 sm:p-8">
        <div className="border-b border-border-subtle pb-4">
          <h2 className="font-display text-xl font-semibold text-primary">
            Profile Portraits ({initialProfile?.portraits.length ?? 0})
          </h2>
          <p className="mt-1 text-sm text-secondary">
            Photos displayed in the About portrait switcher. Upload JPEG/PNG/WebP
            (max 5 MB) or link an existing storage path.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(initialProfile?.portraits ?? []).map((portrait) => {
            const isEditing = editingPortraitId === portrait.id;
            return (
              <div
                key={portrait.id}
                className="flex flex-col justify-between overflow-hidden rounded-[6px] border border-border-subtle bg-[#111111]"
              >
                <div className="relative aspect-[4/5] w-full bg-[#141414]">
                  <Image
                    src={portrait.publicUrl}
                    alt={portrait.alt}
                    fill
                    unoptimized
                    sizes="300px"
                    className="object-cover"
                  />
                </div>

                {isEditing ? (
                  <div className="space-y-2.5 p-3">
                    <input
                      aria-label="Storage path"
                      value={editPortraitForm.storagePath}
                      onChange={(e) =>
                        setEditPortraitForm((p) => ({
                          ...p,
                          storagePath: e.target.value,
                        }))
                      }
                      className={adminInputClass}
                    />
                    <input
                      aria-label="Alt text"
                      value={editPortraitForm.alt}
                      onChange={(e) =>
                        setEditPortraitForm((p) => ({ ...p, alt: e.target.value }))
                      }
                      className={adminInputClass}
                    />
                    <input
                      aria-label="Caption"
                      value={editPortraitForm.caption}
                      onChange={(e) =>
                        setEditPortraitForm((p) => ({
                          ...p,
                          caption: e.target.value,
                        }))
                      }
                      placeholder="Caption"
                      className={adminInputClass}
                    />
                    <input
                      aria-label="Sort order"
                      type="number"
                      min={0}
                      value={editPortraitForm.sortOrder}
                      onChange={(e) =>
                        setEditPortraitForm((p) => ({
                          ...p,
                          sortOrder: e.target.value,
                        }))
                      }
                      className={adminInputClass}
                    />
                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleSavePortraitEdit(portrait.id)}
                        className="flex-1 rounded-[4px] bg-accent py-1.5 text-xs font-semibold text-[#111111]"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingPortraitId(null)}
                        className="rounded-[4px] border border-border-subtle px-3 py-1.5 text-xs text-secondary"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 p-4">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-[0.14em] text-accent">
                        Order #{portrait.sortOrder}
                      </p>
                      <p className="mt-1 truncate text-sm font-medium text-primary">
                        {portrait.caption || "No caption"}
                      </p>
                      <p className="truncate text-xs text-muted">
                        {portrait.alt}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-2 border-t border-border-subtle pt-3">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPortraitId(portrait.id);
                          setEditPortraitForm({
                            storagePath: portrait.storagePath,
                            alt: portrait.alt,
                            caption: portrait.caption ?? "",
                            sortOrder: String(portrait.sortOrder),
                          });
                        }}
                        className="rounded-[6px] border border-border-subtle px-3 py-1.5 text-xs font-medium text-secondary hover:border-primary/40 hover:text-primary"
                      >
                        Edit
                      </button>
                      <ConfirmDeleteButton
                        itemName={portrait.caption || portrait.alt}
                        onConfirm={async () => {
                          const res = await deletePortraitAction(portrait.id);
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
                )}
              </div>
            );
          })}
        </div>

        {/* Add Portrait Form */}
        <form
          onSubmit={handleAddPortrait}
          className="space-y-4 rounded-[6px] border border-dashed border-border-subtle bg-[#141414] p-5"
        >
          <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-primary">
            <Plus className="h-4 w-4 text-accent" aria-hidden="true" />
            <span>Add Portrait</span>
          </h3>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1.5">
              <label htmlFor="new-portrait-file" className={adminLabelClass}>
                Upload Image (Optional)
              </label>
              <label
                htmlFor="new-portrait-file"
                className="flex min-h-[42px] cursor-pointer items-center gap-2 rounded-[6px] border border-border-subtle bg-[#111111] px-3 py-2 text-xs text-secondary hover:border-accent/60"
              >
                <Upload className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span className="truncate">
                  {newPortraitFile ? newPortraitFile.name : "Choose JPEG/PNG/WebP"}
                </span>
                <input
                  id="new-portrait-file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={(e) =>
                    setNewPortraitFile(e.target.files?.[0] ?? null)
                  }
                />
              </label>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="new-portrait-path" className={adminLabelClass}>
                Or Existing Path
              </label>
              <input
                id="new-portrait-path"
                list="portrait-storage-paths"
                value={newPortraitPath}
                onChange={(e) => setNewPortraitPath(e.target.value)}
                placeholder="/images/profile/... or profile/..."
                className={adminInputClass}
              />
              <datalist id="portrait-storage-paths">
                {availableStoragePaths.map((p) => (
                  <option key={p} value={p} />
                ))}
              </datalist>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="new-portrait-alt" className={adminLabelClass}>
                Alt Text
              </label>
              <input
                id="new-portrait-alt"
                value={newPortraitAlt}
                onChange={(e) => setNewPortraitAlt(e.target.value)}
                required
                placeholder="Portrait description"
                className={adminInputClass}
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2 space-y-1.5">
                <label htmlFor="new-portrait-caption" className={adminLabelClass}>
                  Caption
                </label>
                <input
                  id="new-portrait-caption"
                  value={newPortraitCaption}
                  onChange={(e) => setNewPortraitCaption(e.target.value)}
                  placeholder="Optional"
                  className={adminInputClass}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="new-portrait-order" className={adminLabelClass}>
                  Order
                </label>
                <input
                  id="new-portrait-order"
                  type="number"
                  min={0}
                  value={newPortraitOrder}
                  onChange={(e) => setNewPortraitOrder(e.target.value)}
                  className={adminInputClass}
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-[6px] bg-accent px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#111111] hover:bg-[#e3ff73] disabled:opacity-60"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Portrait</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
