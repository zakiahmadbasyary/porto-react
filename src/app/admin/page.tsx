import { ContentStatus, MessageStatus } from "@prisma/client";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { requireAdminOrRedirect } from "@/lib/auth/admin";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const admin = await requireAdminOrRedirect();
  await prisma.$connect();

  const [
    totalProjects,
    publishedProjects,
    draftProjects,
    totalSkills,
    totalExperiences,
    totalCertificates,
    unreadMessages,
    totalEducation,
    totalMediaImages,
    totalPortraits,
    totalTechnologies,
    totalSettings,
    recentProjects,
    recentMessages,
  ] = await Promise.all([
    prisma.project.count(),
    prisma.project.count({ where: { status: ContentStatus.PUBLISHED } }),
    prisma.project.count({ where: { status: ContentStatus.DRAFT } }),
    prisma.skill.count(),
    prisma.experience.count(),
    prisma.certificate.count(),
    prisma.message.count({ where: { status: MessageStatus.UNREAD } }),
    prisma.education.count(),
    prisma.projectImage.count(),
    prisma.profilePortrait.count(),
    prisma.technology.count(),
    prisma.siteSetting.count(),
    prisma.project.findMany({
      orderBy: { sortOrder: "asc" },
      take: 5,
      select: {
        id: true,
        number: true,
        slug: true,
        title: true,
        sectionType: true,
        status: true,
      },
    }),
    prisma.message.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        name: true,
        email: true,
        subject: true,
        status: true,
        createdAt: true,
      },
    }),
  ]);

  const metrics = [
    { label: "Total Projects", value: totalProjects, highlight: false },
    { label: "Published Projects", value: publishedProjects, highlight: true },
    { label: "Draft Projects", value: draftProjects, highlight: false },
    { label: "Total Skills", value: totalSkills, highlight: false },
    { label: "Total Experiences", value: totalExperiences, highlight: false },
    { label: "Total Certificates", value: totalCertificates, highlight: false },
    {
      label: "Unread Messages",
      value: unreadMessages,
      highlight: unreadMessages > 0,
    },
  ];

  return (
    <div className="space-y-10">
      {/* Page Title */}
      <div className="flex flex-col justify-between gap-4 border-b border-border-subtle pb-6 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">
            00 / Dashboard Overview
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl">
            Portfolio CMS
          </h1>
          <p className="max-w-2xl text-sm text-secondary">
            Live database metrics loaded from Supabase PostgreSQL for{" "}
            <span className="text-primary">{admin.email}</span>.
          </p>
        </div>
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
          Read-Only Foundation
        </p>
      </div>

      {/* 7 Real Metrics Grid */}
      <section aria-labelledby="overview-metrics-heading" className="space-y-4">
        <h2
          id="overview-metrics-heading"
          className="text-xs font-medium uppercase tracking-[0.18em] text-muted"
        >
          Content Summary
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className="rounded-[6px] border border-border-subtle bg-surface p-6 transition-colors hover:border-primary/30"
            >
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-secondary">
                {metric.label}
              </p>
              <p
                className={
                  metric.highlight
                    ? "mt-3 font-display text-4xl font-bold tracking-tight text-accent"
                    : "mt-3 font-display text-4xl font-bold tracking-tight text-primary"
                }
              >
                {metric.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Two-Column Database Snapshots */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Projects Snapshot */}
        <section
          aria-labelledby="recent-projects-heading"
          className="rounded-[6px] border border-border-subtle bg-surface p-6 lg:col-span-7"
        >
          <div className="flex items-center justify-between border-b border-border-subtle pb-4">
            <h2
              id="recent-projects-heading"
              className="font-display text-lg font-semibold text-primary"
            >
              Seeded Projects
            </h2>
            <Link
              href="/admin/projects"
              className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-[0.14em] text-accent hover:underline"
            >
              <span>Projects</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {recentProjects.length === 0 ? (
            <p className="py-8 text-sm text-muted">No projects found in database.</p>
          ) : (
            <ul className="divide-y divide-border-subtle">
              {recentProjects.map((project) => (
                <li
                  key={project.id}
                  className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center"
                >
                  <div className="flex items-baseline gap-3">
                    <span className="font-display text-sm font-semibold text-muted">
                      {project.number}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-primary">
                        {project.title}
                      </p>
                      <p className="text-xs text-muted">
                        {project.sectionType === "SELECTED_WORK"
                          ? "Selected Work"
                          : "Playground"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="rounded-[4px] border border-border-subtle bg-[#111111] px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-[0.12em] text-secondary">
                      {project.status}
                    </span>
                    <Link
                      href={`/works/${project.slug}`}
                      className="inline-flex items-center gap-1 text-xs text-secondary transition-colors hover:text-accent"
                    >
                      <span>View</span>
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Messages & System Inventory */}
        <div className="space-y-6 lg:col-span-5">
          <section
            aria-labelledby="recent-messages-heading"
            className="rounded-[6px] border border-border-subtle bg-surface p-6"
          >
            <div className="flex items-center justify-between border-b border-border-subtle pb-4">
              <h2
                id="recent-messages-heading"
                className="font-display text-lg font-semibold text-primary"
              >
                Recent Messages
              </h2>
              <Link
                href="/admin/messages"
                className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-[0.14em] text-accent hover:underline"
              >
                <span>Inbox</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {recentMessages.length === 0 ? (
              <p className="py-6 text-sm text-secondary">
                No contact messages received yet.
              </p>
            ) : (
              <ul className="divide-y divide-border-subtle">
                {recentMessages.map((msg) => (
                  <li key={msg.id} className="py-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium text-primary">
                        {msg.name}
                      </p>
                      <span className="text-[11px] uppercase tracking-[0.12em] text-muted">
                        {msg.status}
                      </span>
                    </div>
                    <p className="truncate text-xs text-secondary">
                      {msg.subject || msg.email}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section
            aria-labelledby="cms-inventory-heading"
            className="rounded-[6px] border border-border-subtle bg-surface p-6"
          >
            <h2
              id="cms-inventory-heading"
              className="border-b border-border-subtle pb-4 font-display text-lg font-semibold text-primary"
            >
              Database Inventory
            </h2>
            <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs uppercase tracking-[0.12em] text-muted">
                  Education
                </dt>
                <dd className="mt-1 font-display text-xl font-semibold text-primary">
                  {totalEducation}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-[0.12em] text-muted">
                  Technologies
                </dt>
                <dd className="mt-1 font-display text-xl font-semibold text-primary">
                  {totalTechnologies}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-[0.12em] text-muted">
                  Media Assets
                </dt>
                <dd className="mt-1 font-display text-xl font-semibold text-primary">
                  {totalMediaImages + totalPortraits}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-[0.12em] text-muted">
                  Site Settings
                </dt>
                <dd className="mt-1 font-display text-xl font-semibold text-primary">
                  {totalSettings}
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
}
