import Link from "next/link";
import { Container } from "@/components/layout/Container";

interface FooterLinkItem {
  id: string;
  label: string;
  url: string;
}

interface FooterProps {
  primaryText: string;
  secondaryText: string;
  links: FooterLinkItem[];
}

export function Footer({ primaryText, secondaryText, links }: FooterProps) {
  return (
    <footer className="border-t border-border-subtle py-12">
      <Container className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div className="space-y-1.5">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">
            {primaryText}
          </p>
          <p className="text-xs uppercase tracking-[0.15em] text-muted">
            {secondaryText}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-medium uppercase tracking-[0.14em] text-secondary">
          <Link href="/#home" className="py-1 transition-colors hover:text-accent">
            Top ↑
          </Link>
          {links.map((link) => {
            const isMail = link.url.startsWith("mailto:");
            return (
              <a
                key={link.id}
                href={link.url}
                target={isMail ? undefined : "_blank"}
                rel={isMail ? undefined : "noopener noreferrer"}
                className="py-1 transition-colors hover:text-accent"
              >
                {link.label}
              </a>
            );
          })}
        </div>
      </Container>
    </footer>
  );
}
