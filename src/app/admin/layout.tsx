import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { requireAdminOrRedirect } from "@/lib/auth/admin";
import { LogoutButton } from "@/app/admin/LogoutButton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "Admin Console",
    template: "%s | Admin",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const admin = await requireAdminOrRedirect();

  return (
    <div className="min-h-[calc(100svh-5rem)] pb-20 pt-28">
      <Container className="space-y-10">
        <div className="flex flex-col justify-between gap-4 rounded-[8px] border border-border-subtle bg-surface p-5 sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent">
                Admin Session Verified
              </p>
              <p className="text-sm font-medium text-primary">{admin.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[6px] border border-border-subtle bg-[#111111] px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-secondary transition-colors hover:border-primary/40 hover:text-primary"
            >
              <span>Public Site</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <LogoutButton />
          </div>
        </div>

        {children}
      </Container>
    </div>
  );
}
