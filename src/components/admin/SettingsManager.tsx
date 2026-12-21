"use client";

import { ArrowUpRight, Plus, Save, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import {
  deleteSiteSettingAction,
  deleteSocialLinkAction,
  saveSiteSettingAction,
  saveSocialLinkAction,
  toggleSocialLinkActiveAction,
} from "@/app/admin/settings/actions";
import { ActionFeedback } from "@/components/admin/ActionFeedback";
import {
  adminInputClass,
  adminLabelClass,
  AdminPageHeader,
  StatusBadge,
} from "@/components/admin/AdminPrimitives";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { cn } from "@/lib/utils";

export interface SiteSettingRecord {
  id: string;
  key: string;
  value: string;
}

export interface SocialLinkRecord {
  id: string;
  platform: string;
  label: string;
  url: string;
  iconName: string | null;
  showInHero: boolean;
  showInContact: boolean;
  showInFooter: boolean;
  sortOrder: number;
  isActive: boolean;
}

export function SettingsManager({
  settings,
  socialLinks,
}: {
  settings: SiteSettingRecord[];
  socialLinks: SocialLinkRecord[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ success?: string; error?: string }>({});
  const [tab, setTab] = useState<"settings" | "social">("settings");
  const [search, setSearch] = useState("");

  // Site setting form
  const [editingSettingId, setEditingSettingId] = useState<string | null>(null);
  const [settingKey, setSettingKey] = useState("");
  const [settingValue, setSettingValue] = useState("");

  // Social link form
  const [editingSocialId, setEditingSocialId] = useState<string | null>(null);
  const [platform, setPlatform] = useState("");
  const [label, setLabel] = useState("");
  const [url, setUrl] = useState("");
  const [iconName, setIconName] = useState("ExternalLink");
  const [showInHero, setShowInHero] = useState(false);
  const [showInContact, setShowInContact] = useState(true);
  const [showInFooter, setShowInFooter] = useState(true);
  const [sortOrder, setSortOrder] = useState(String(socialLinks.length + 1));
  const [isActive, setIsActive] = useState(true);

  const resetSettingForm = () => {
    setEditingSettingId(null);
    setSettingKey("");
    setSettingValue("");
  };

  const resetSocialForm = () => {
    setEditingSocialId(null);
    setPlatform("");
    setLabel("");
    setUrl("");
    setIconName("ExternalLink");
    setShowInHero(false);
    setShowInContact(true);
    setShowInFooter(true);
    setSortOrder(String(socialLinks.length + 1));
    setIsActive(true);
  };

  const filteredSettings = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return settings;
    return settings.filter(
      (s) =>
        s.key.toLowerCase().includes(q) || s.value.toLowerCase().includes(q)
    );
  }, [settings, search]);

  return (
    <div className="space-y-8">
      <AdminPageHeader
        indexLabel="09 / Settings & Social Links"
        title="Site Settings & Social Links"
        description="Manage SEO metadata, section headings, footer text, and social/contact links."
        actions={
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab("settings")}
              className={cn(
                "min-h-[40px] rounded-[6px] border px-4 py-2 text-xs font-medium uppercase tracking-[0.14em]",
                tab === "settings"
                  ? "border-accent bg-accent text-[#111111]"
                  : "border-border-subtle bg-surface text-secondary hover:text-primary"
              )}
            >
              Site Settings ({settings.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("social")}
              className={cn(
                "min-h-[40px] rounded-[6px] border px-4 py-2 text-xs font-medium uppercase tracking-[0.14em]",
                tab === "social"
                  ? "border-accent bg-accent text-[#111111]"
                  : "border-border-subtle bg-surface text-secondary hover:text-primary"
              )}
            >
              Social Links ({socialLinks.length})
            </button>
          </div>
        }
      />

      <ActionFeedback success={feedback.success} error={feedback.error} />

      {tab === "settings" ? (
        <div className="space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setFeedback({});
              startTransition(async () => {
                const res = await saveSiteSettingAction(editingSettingId, {
                  key: settingKey,
                  value: settingValue,
                });
                if (res.ok) {
                  setFeedback({ success: res.message });
                  resetSettingForm();
                  router.refresh();
                } else {
                  setFeedback({ error: res.error });
                }
              });
            }}
            className="space-y-4 rounded-[8px] border border-border-subtle bg-surface p-6"
          >
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <h2 className="font-display text-lg font-semibold text-primary">
                {editingSettingId ? "Edit Setting" : "Add / Update Setting"}
              </h2>
              {editingSettingId ? (
                <button
                  type="button"
                  onClick={resetSettingForm}
                  className="text-xs uppercase tracking-[0.12em] text-muted hover:text-primary"
                >
                  Cancel
                </button>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="space-y-1.5">
                <label htmlFor="setting-key" className={adminLabelClass}>
                  Key
                </label>
                <input
                  id="setting-key"
                  value={settingKey}
                  onChange={(e) => setSettingKey(e.target.value)}
                  required
                  placeholder="section.works.title"
                  className={adminInputClass}
                />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label htmlFor="setting-value" className={adminLabelClass}>
                  Value
                </label>
                <input
                  id="setting-value"
                  value={settingValue}
                  onChange={(e) => setSettingValue(e.target.value)}
                  required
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
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Save Setting</span>
              </button>
            </div>
          </form>

          <div className="relative max-w-sm">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              aria-label="Search site settings"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search key or value..."
              className="min-h-[40px] w-full rounded-[6px] border border-border-subtle bg-surface pl-9 pr-3 text-sm text-primary placeholder:text-muted focus:border-accent focus:outline-none"
            />
          </div>

          <ul className="divide-y divide-border-subtle rounded-[6px] border border-border-subtle bg-surface">
            {filteredSettings.map((setting) => (
              <li
                key={setting.id}
                className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-1">
                  <p className="font-mono text-xs text-accent">{setting.key}</p>
                  <p className="break-words text-sm text-primary">
                    {setting.value}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSettingId(setting.id);
                      setSettingKey(setting.key);
                      setSettingValue(setting.value);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="min-h-[34px] rounded-[6px] border border-border-subtle bg-[#111111] px-3 py-1 text-xs text-primary"
                  >
                    Edit
                  </button>
                  <ConfirmDeleteButton
                    itemName={setting.key}
                    onConfirm={async () => {
                      const res = await deleteSiteSettingAction(setting.id);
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
      ) : (
        <div className="space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setFeedback({});
              startTransition(async () => {
                const res = await saveSocialLinkAction(editingSocialId, {
                  platform,
                  label,
                  url,
                  iconName,
                  showInHero,
                  showInContact,
                  showInFooter,
                  sortOrder: Number(sortOrder),
                  isActive,
                });
                if (res.ok) {
                  setFeedback({ success: res.message });
                  resetSocialForm();
                  router.refresh();
                } else {
                  setFeedback({ error: res.error });
                }
              });
            }}
            className="space-y-4 rounded-[8px] border border-border-subtle bg-surface p-6"
          >
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <h2 className="font-display text-lg font-semibold text-primary">
                {editingSocialId ? "Edit Social Link" : "Add Social Link"}
              </h2>
              {editingSocialId ? (
                <button
                  type="button"
                  onClick={resetSocialForm}
                  className="text-xs uppercase tracking-[0.12em] text-muted hover:text-primary"
                >
                  Cancel
                </button>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
              <div className="space-y-1.5">
                <label htmlFor="soc-platform" className={adminLabelClass}>
                  Platform
                </label>
                <input
                  id="soc-platform"
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value)}
                  required
                  placeholder="github"
                  className={adminInputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="soc-label" className={adminLabelClass}>
                  Label
                </label>
                <input
                  id="soc-label"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  required
                  placeholder="GitHub"
                  className={adminInputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="soc-icon" className={adminLabelClass}>
                  Icon Key
                </label>
                <select
                  id="soc-icon"
                  value={iconName}
                  onChange={(e) => setIconName(e.target.value)}
                  className={adminInputClass}
                >
                  <option value="GitHubIcon">GitHubIcon</option>
                  <option value="LinkedInIcon">LinkedInIcon</option>
                  <option value="Mail">Mail</option>
                  <option value="FileText">FileText</option>
                  <option value="ExternalLink">ExternalLink</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="soc-order" className={adminLabelClass}>
                  Order
                </label>
                <input
                  id="soc-order"
                  type="number"
                  min={0}
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  className={adminInputClass}
                />
              </div>

              <div className="space-y-1.5 md:col-span-4">
                <label htmlFor="soc-url" className={adminLabelClass}>
                  URL (https://... or mailto:...)
                </label>
                <input
                  id="soc-url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  required
                  className={adminInputClass}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-4">
              <div className="flex flex-wrap gap-5 text-sm text-secondary">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={showInHero}
                    onChange={(e) => setShowInHero(e.target.checked)}
                    className="h-4 w-4 accent-[#D6FF3F]"
                  />
                  <span>Show in Hero</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={showInContact}
                    onChange={(e) => setShowInContact(e.target.checked)}
                    className="h-4 w-4 accent-[#D6FF3F]"
                  />
                  <span>Show in Contact</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={showInFooter}
                    onChange={(e) => setShowInFooter(e.target.checked)}
                    className="h-4 w-4 accent-[#D6FF3F]"
                  />
                  <span>Show in Footer</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="h-4 w-4 accent-[#D6FF3F]"
                  />
                  <span>Active</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-[6px] bg-accent px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#111111] hover:bg-[#e3ff73] disabled:opacity-60"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {editingSocialId ? "Update Social Link" : "Add Social Link"}
                </span>
              </button>
            </div>
          </form>

          <ul className="divide-y divide-border-subtle rounded-[6px] border border-border-subtle bg-surface">
            {socialLinks.map((link) => (
              <li
                key={link.id}
                className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-muted">
                      #{link.sortOrder}
                    </span>
                    <span className="text-sm font-medium text-primary">
                      {link.label}
                    </span>
                    <StatusBadge
                      status={link.isActive ? "ACTIVE" : "ARCHIVED"}
                    />
                  </div>
                  <p className="text-xs text-muted">
                    {link.url} · Locations:{" "}
                    {[
                      link.showInHero && "Hero",
                      link.showInContact && "Contact",
                      link.showInFooter && "Footer",
                    ]
                      .filter(Boolean)
                      .join(", ") || "None"}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-[6px] border border-border-subtle bg-[#111111] px-2.5 py-1 text-xs text-secondary hover:text-accent"
                  >
                    <span>Open</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      startTransition(async () => {
                        const res = await toggleSocialLinkActiveAction(
                          link.id,
                          !link.isActive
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
                    {link.isActive ? "Disable" : "Enable"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSocialId(link.id);
                      setPlatform(link.platform);
                      setLabel(link.label);
                      setUrl(link.url);
                      setIconName(link.iconName ?? "ExternalLink");
                      setShowInHero(link.showInHero);
                      setShowInContact(link.showInContact);
                      setShowInFooter(link.showInFooter);
                      setSortOrder(String(link.sortOrder));
                      setIsActive(link.isActive);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="min-h-[34px] rounded-[6px] border border-border-subtle bg-[#111111] px-2.5 py-1 text-xs text-primary"
                  >
                    Edit
                  </button>
                  <ConfirmDeleteButton
                    itemName={link.label}
                    onConfirm={async () => {
                      const res = await deleteSocialLinkAction(link.id);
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
