"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Container } from "@/components/layout/Container";
import { profile } from "@/data/profile";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { id: "home", label: "Home", href: "/#home" },
  { id: "works", label: "Works", href: "/#works" },
  { id: "about", label: "About", href: "/#about" },
  { id: "contact", label: "Contact", href: "/#contact" },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const isHomePage = pathname === "/";
  const isWorkDetail = pathname.startsWith("/works");

  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>(
    isWorkDetail ? "works" : "home"
  );
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!isHomePage) {
      return;
    }

    const sectionIds = ["home", "works", "about", "contact"];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      {
        rootMargin: "-30% 0px -55% 0px",
        threshold: 0,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isHomePage]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const currentActive = isWorkDetail ? "works" : activeSection;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        scrolled || mobileOpen
          ? "border-b border-border-subtle bg-[#111111]/90 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      )}
    >
      <a
        href="#main-content"
        className="visually-hidden fixed left-4 top-4 z-[60] rounded-[6px] bg-accent px-4 py-2 text-sm font-semibold text-[#111111]"
      >
        Skip to main content
      </a>

      <Container className="flex h-20 items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="font-display text-base font-bold tracking-[-0.03em] text-primary transition-colors hover:text-accent sm:text-lg"
          >
            {profile.wordmark}
          </Link>

          <span className="hidden items-center gap-2 rounded-full border border-border-subtle bg-surface px-3 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-secondary lg:inline-flex">
            <span
              className="h-1.5 w-1.5 rounded-full bg-accent"
              aria-hidden="true"
            />
            <span>{profile.status}</span>
          </span>
        </div>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-8 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = currentActive === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                aria-current={isActive ? "true" : undefined}
                className={cn(
                  "relative py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "text-accent"
                    : "text-secondary hover:text-primary"
                )}
              >
                {item.label}
                {isActive ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-accent"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-[6px] border border-border-subtle bg-surface text-primary transition-colors hover:border-primary/40 hover:bg-surface-hover md:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </Container>

      {mobileOpen ? (
        <nav
          id="mobile-navigation"
          aria-label="Mobile"
          className="border-t border-border-subtle bg-[#111111]/95 px-5 py-6 backdrop-blur-md md:hidden"
        >
          <div className="mb-5 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-secondary">
            <span
              className="h-1.5 w-1.5 rounded-full bg-accent"
              aria-hidden="true"
            />
            <span>{profile.status}</span>
          </div>
          <ul className="flex flex-col gap-2">
            {NAV_ITEMS.map((item) => {
              const isActive = currentActive === item.id;
              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    aria-current={isActive ? "true" : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex min-h-[44px] items-center justify-between border-b border-border-subtle/60 py-2 font-display text-2xl font-medium transition-colors",
                      isActive ? "text-accent" : "text-primary hover:text-accent"
                    )}
                  >
                    <span>{item.label}</span>
                    {isActive ? (
                      <span className="text-xs uppercase tracking-[0.16em]">
                        Active
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
