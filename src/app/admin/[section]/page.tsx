import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdminOrRedirect } from "@/lib/auth/admin";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const SECTION_CONFIG: Record<
  string,
  {
    indexLabel: string;
    title: string;
    description: string;
    getCount: () => Promise<number>;
    unit: string;
  }
> = {
  profile: {
    indexLabel: "01 / Profile",
    title: "Profile & Portraits",
    description:
      "Manage primary identity, bio, availability status, CV link, and portrait photos.",
    getCount: () => prisma.profile.count(),
    unit: "Profile record(s)",
  },
  projects: {
    indexLabel: "02 / Projects",
    title: "Projects & Case Studies",
    description:
      "Manage Selected Works and Playground projects, technology tags, and gallery images.",
    getCount: () => prisma.project.count(),
    unit: "Project(s)",
  },
  skills: {
    indexLabel: "03 / Skills",
    title: "Skill Categories & Items",
    description: "Manage expertise categories and technical skills.",
    getCount: () => prisma.skill.count(),
    unit: "Skill(s)",
  },
  experience: {
    indexLabel: "04 / Experience",
    title: "Work Experience",
    description:
      "Manage career timeline entries, periods, and responsibility lists.",
    getCount: () => prisma.experience.count(),
    unit: "Experience record(s)",
  },
  education: {
    indexLabel: "05 / Education",
    title: "Education History",
    description: "Manage academic degrees, institutions, and notes.",
    getCount: () => prisma.education.count(),
    unit: "Education record(s)",
  },
  certificates: {
    indexLabel: "06 / Certificates",
    title: "Certificates & Credentials",
    description:
      "Manage verified certifications, issuers, years, and credential URLs.",
    getCount: () => prisma.certificate.count(),
    unit: "Certificate(s)",
  },
  media: {
    indexLabel: "07 / Media",
    title: "Media Storage",
    description:
      "Manage uploaded assets in the Supabase portfolio-media bucket.",
    getCount: async () => {
      const [projectImages, portraits] = await Promise.all([
        prisma.projectImage.count(),
        prisma.profilePortrait.count(),
      ]);
      return projectImages + portraits;
    },
    unit: "Tracked media record(s)",
  },
  messages: {
    indexLabel: "08 / Messages",
    title: "Contact Inbox",
    description: "Review and triage incoming contact messages.",
    getCount: () => prisma.message.count(),
    unit: "Message(s)",
  },
  settings: {
    indexLabel: "09 / Settings",
    title: "Site Settings & Social Links",
    description:
      "Manage SEO metadata, section headings, footer copy, and social links.",
    getCount: () => prisma.siteSetting.count(),
    unit: "Site setting(s)",
  },
};

interface AdminSectionPageProps {
  params: Promise<{ section: string }>;
}

export default async function AdminSectionPage({
  params,
}: AdminSectionPageProps) {
  await requireAdminOrRedirect();

  const { section } = await params;
  const config = SECTION_CONFIG[section];

  if (!config) {
    notFound();
  }

  const recordCount = await config.getCount();

  return (
    <div className="space-y-8">
      <div className="space-y-3 border-b border-border-subtle pb-6">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">
          {config.indexLabel}
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl">
          {config.title}
        </h1>
        <p className="max-w-2xl text-sm text-secondary">
          {config.description}
        </p>
      </div>

      <div className="rounded-[8px] border border-border-subtle bg-surface p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
              Current Database Count
            </p>
            <p className="font-display text-4xl font-bold text-primary">
              {recordCount}{" "}
              <span className="text-base font-normal text-secondary">
                {config.unit}
              </span>
            </p>
          </div>

          <Link
            href="/admin"
            className="inline-flex min-h-[42px] items-center gap-2 rounded-[6px] border border-border-subtle bg-[#111111] px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-secondary transition-colors hover:border-accent/60 hover:text-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Overview</span>
          </Link>
        </div>

        <p className="mt-6 border-t border-border-subtle pt-5 text-sm text-muted">
          CRUD management for this module will be enabled in the next phase.
        </p>
      </div>
    </div>
  );
}
