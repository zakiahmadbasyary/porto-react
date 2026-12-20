import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { profile } from "@/data/profile";

export function Footer() {
  return (
    <footer className="border-t border-border-subtle py-12">
      <Container className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div className="space-y-1.5">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">
            DESIGNED &amp; BUILT BY ZAKI
          </p>
          <p className="text-xs uppercase tracking-[0.15em] text-muted">
            © 2026 — MADE WITH CURIOSITY.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-medium uppercase tracking-[0.14em] text-secondary">
          <Link href="/#home" className="py-1 transition-colors hover:text-accent">
            Top ↑
          </Link>
          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            className="py-1 transition-colors hover:text-accent"
          >
            GitHub
          </a>
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="py-1 transition-colors hover:text-accent"
          >
            LinkedIn
          </a>
          <a
            href={`mailto:${profile.email}`}
            className="py-1 transition-colors hover:text-accent"
          >
            Email
          </a>
        </div>
      </Container>
    </footer>
  );
}
