import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdminOrRedirect } from "@/lib/auth/admin";
import { prisma } from "@/lib/prisma";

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

  const profile = await prisma.profile.findFirst({
    orderBy: { createdAt: "asc" },
    select: {
      wordmark: true,
      fullName: true,
    },
  });

  const adminName = admin.name ?? profile?.fullName ?? admin.email;
  const wordmark = profile?.wordmark ?? "ZAKI.AHMAD";

  return (
    <AdminShell
      wordmark={wordmark}
      adminName={adminName}
      adminEmail={admin.email}
    >
      {children}
    </AdminShell>
  );
}
