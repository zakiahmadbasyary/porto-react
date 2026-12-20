import Link from "next/link";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  variant?: "primary" | "secondary" | "ghost";
  children: ReactNode;
  external?: boolean;
}

export function EditorialLink({
  href,
  variant = "primary",
  children,
  external = false,
  className,
  ...props
}: ButtonProps) {
  const base =
    "group inline-flex min-h-[44px] items-center justify-center gap-2.5 rounded-[6px] px-6 py-3 text-sm font-medium transition-colors duration-200";

  const variants = {
    primary:
      "bg-accent text-[#111111] hover:bg-[#e3ff73]",
    secondary:
      "border border-border-subtle bg-surface text-primary hover:border-primary/40 hover:bg-surface-hover",
    ghost:
      "border border-transparent px-3 text-secondary hover:text-accent",
  };

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(base, variants[variant], className)}
        {...props}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={cn(base, variants[variant], className)} {...props}>
      {children}
    </Link>
  );
}
