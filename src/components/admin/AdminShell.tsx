"use client";

import {
  ArrowUpRight,
  Award,
  Briefcase,
  Cpu,
  FolderKanban,
  GraduationCap,
  Image as ImageIcon,
  LayoutDashboard,
  Mail,
  Menu,
  Settings,
  User,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { LogoutButton } from "@/app/admin/LogoutButton";
import { cn } from "@/lib/utils";

interface AdminShellProps {
  wordmark: string;
  adminName: string;
  adminEmail: string;
  children: ReactNode;
}

const ADMIN_NAV_ITEMS = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Profile", href: "/admin/profile", icon: User },
  { label: "Projects", href: "/admin/projects", icon: FolderKanban },
  { label: "Skills", href: "/admin/skills", icon: Cpu },
  { label: "Experience", href: "/admin/experience", icon: Briefcase },
  { label: "Education", href: "/admin/education", icon: GraduationCap },
  { label: "Certificates", href: "/admin/certificates", icon: Award },
  { label: "Media", href: "/admin/media", icon: ImageIcon },
  { label: "Messages", href: "/admin/messages", icon: Mail },
  { label: "Settings", href: "/admin/settings", icon: Settings },
] as const;

export function AdminShell({
  wordmark,
  adminName,
  adminEmail,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const currentNav =
    ADMIN_NAV_ITEMS.find((item) =>
      item.href === "/admin"
        ? pathname === "/admin"
        : pathname === item.href || pathname.startsWith(`${item.href}/`)
    ) ?? ADMIN_NAV_ITEMS[0];

  const renderNavLinks = (onNavigate?: () => void) => (
    <ul className="space-y-1">
      {ADMIN_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              onClick={onNavigate}
              className={cn(
                "group flex min-h-[42px] items-center gap-3 rounded-[6px] border px-3.5 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "border-accent/40 bg-surface-hover text-accent"
                  : "border-transparent text-secondary hover:border-border-subtle hover:bg-surface-hover/60 hover:text-primary"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0 transition-colors",
                  isActive
                    ? "text-accent"
                    : "text-muted group-hover:text-primary"
                )}
                aria-hidden="true"
              />
              <span>{item.label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="flex min-h-screen bg-canvas text-primary">
      {/* Skip link */}
      <a
        href="#admin-main"
        className="visually-hidden fixed left-4 top-4 z-[60] rounded-[6px] bg-accent px-4 py-2 text-sm font-semibold text-[#111111]"
      >
        Skip to admin content
      </a>

      {/* Desktop Sidebar */}
      <aside
        aria-label="Admin sidebar"
        className="hidden border-r border-border-subtle bg-[#141414] lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between"
      >
        <div>
          <div className="flex h-16 items-center justify-between border-b border-border-subtle px-6">
            <Link
              href="/admin"
              className="font-display text-base font-bold tracking-[-0.03em] text-primary transition-colors hover:text-accent"
            >
              {wordmark}
            </Link>
            <span className="rounded-[4px] border border-accent/40 bg-accent/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">
              CMS
            </span>
          </div>

          <nav aria-label="Admin navigation" className="p-4">
            <p className="mb-3 px-3 text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
              Workspace
            </p>
            {renderNavLinks()}
          </nav>
        </div>

        <div className="border-t border-border-subtle p-4">
          <div className="rounded-[6px] border border-border-subtle bg-surface p-3.5">
            <p className="truncate text-sm font-medium text-primary">
              {adminName}
            </p>
            <p className="mt-0.5 truncate text-xs text-muted">{adminEmail}</p>
            <Link
              href="/"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-secondary transition-colors hover:text-accent"
            >
              <span>Public Portfolio</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
          />
          <aside
            id="admin-mobile-sidebar"
            aria-label="Mobile admin navigation"
            className="fixed inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col justify-between border-r border-border-subtle bg-[#141414]"
          >
            <div className="overflow-y-auto">
              <div className="flex h-16 items-center justify-between border-b border-border-subtle px-5">
                <div className="flex items-center gap-2.5">
                  <span className="font-display text-base font-bold tracking-[-0.03em] text-primary">
                    {wordmark}
                  </span>
                  <span className="rounded-[4px] border border-accent/40 bg-accent/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">
                    CMS
                  </span>
                </div>
                <button
                  type="button"
                  aria-label="Close admin menu"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-[6px] border border-border-subtle bg-surface text-primary hover:border-primary/40"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <nav aria-label="Mobile admin links" className="p-4">
                {renderNavLinks(() => setMobileOpen(false))}
              </nav>
            </div>

            <div className="border-t border-border-subtle p-4 space-y-3">
              <div>
                <p className="truncate text-sm font-medium text-primary">
                  {adminName}
                </p>
                <p className="truncate text-xs text-muted">{adminEmail}</p>
              </div>
              <div className="flex items-center justify-between gap-2">
                <Link
                  href="/"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[6px] border border-border-subtle bg-surface px-3 py-2 text-xs font-medium uppercase tracking-[0.12em] text-secondary hover:text-accent"
                >
                  <span>Site</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <LogoutButton />
              </div>
            </div>
          </aside>
        </div>
      ) : null}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border-subtle bg-[#111111]/90 px-4 backdrop-blur-md sm:px-6 lg:px-10">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open admin menu"
              aria-expanded={mobileOpen}
              aria-controls="admin-mobile-sidebar"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-[6px] border border-border-subtle bg-surface text-primary transition-colors hover:border-primary/40 hover:bg-surface-hover lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em]">
              <span className="text-muted">Admin</span>
              <span className="text-border-subtle">/</span>
              <span className="text-accent">{currentNav.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium leading-tight text-primary">
                {adminName}
              </p>
              <p className="text-xs text-muted">{adminEmail}</p>
            </div>

            <Link
              href="/"
              className="hidden min-h-[40px] items-center gap-1.5 rounded-[6px] border border-border-subtle bg-surface px-3.5 py-2 text-xs font-medium uppercase tracking-[0.14em] text-secondary transition-colors hover:border-primary/40 hover:text-primary md:inline-flex"
            >
              <span>View Site</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            <LogoutButton />
          </div>
        </header>

        <main
          id="admin-main"
          tabIndex={-1}
          className="flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10"
        >
          <div className="mx-auto w-full max-w-[1280px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
