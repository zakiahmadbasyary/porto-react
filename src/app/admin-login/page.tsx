import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { getCurrentAdmin } from "@/lib/auth/admin";
import { LoginForm } from "@/app/admin-login/LoginForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Sign In",
  robots: {
    index: false,
    follow: false,
  },
};

interface AdminLoginPageProps {
  searchParams: Promise<{ error?: string }>;
}

export default async function AdminLoginPage({
  searchParams,
}: AdminLoginPageProps) {
  const existingAdmin = await getCurrentAdmin();
  if (existingAdmin) {
    redirect("/admin");
  }

  const { error } = await searchParams;
  const initialError =
    error === "unauthorized"
      ? "Access denied. This account does not have active admin privileges."
      : undefined;

  return (
    <main id="main-content" tabIndex={-1} className="flex min-h-screen items-center py-12">
      <Container>
        <div className="mx-auto w-full max-w-md space-y-8">
          <Link
            href="/"
            className="inline-flex min-h-[40px] items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-secondary transition-colors hover:text-accent"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Portfolio</span>
          </Link>

          <div className="rounded-[8px] border border-border-subtle bg-surface p-6 sm:p-8">
            <div className="mb-8 space-y-2 border-b border-border-subtle pb-6">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">
                Restricted Access
              </p>
              <h1 className="font-display text-3xl font-bold tracking-tight text-primary">
                Admin Sign In
              </h1>
              <p className="text-sm text-secondary">
                Sign in with your authorized administrator credentials to manage
                portfolio content.
              </p>
            </div>

            <LoginForm initialError={initialError} />
          </div>
        </div>
      </Container>
    </main>
  );
}
