import { requireAdminOrRedirect } from "@/lib/auth/admin";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const admin = await requireAdminOrRedirect();

  const [projectCount, experienceCount, skillCount, certificateCount, messageCount] =
    await Promise.all([
      prisma.project.count(),
      prisma.experience.count(),
      prisma.skill.count(),
      prisma.certificate.count(),
      prisma.message.count(),
    ]);

  const stats = [
    { label: "Projects", value: projectCount },
    { label: "Experiences", value: experienceCount },
    { label: "Skills", value: skillCount },
    { label: "Certificates", value: certificateCount },
    { label: "Messages", value: messageCount },
  ];

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">
          CMS Overview
        </p>
        <h1 className="type-section font-bold text-primary">
          Portfolio Admin
        </h1>
        <p className="max-w-2xl text-sm text-secondary md:text-base">
          Signed in as <span className="text-primary">{admin.email}</span>.
          Database records below are loaded directly from Supabase PostgreSQL via
          Prisma.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((item) => (
          <div
            key={item.label}
            className="rounded-[6px] border border-border-subtle bg-surface p-5"
          >
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
              {item.label}
            </p>
            <p className="mt-2 font-display text-3xl font-bold text-primary">
              {item.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
