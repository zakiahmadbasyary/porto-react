import "server-only";
import { ContentStatus, ProjectSection } from "@prisma/client";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { prisma } from "@/lib/prisma";
import { getPortfolioMediaPublicUrl } from "@/lib/storage-url";

export interface PublicPortrait {
  id: string;
  url: string;
  alt: string;
  caption: string;
}

export interface PublicProjectCardData {
  id: string;
  slug: string;
  number: string;
  title: string;
  category: string;
  summary: string;
  overview: string;
  sectionType: ProjectSection;
  layoutSize: string | null;
  role: string | null;
  year: string | null;
  githubUrl: string | null;
  demoUrl: string | null;
  highlights: string[];
  challenges: string | null;
  solutions: string | null;
  outcomes: string | null;
  coverUrl: string;
  coverAlt: string;
  gallery: Array<{
    id: string;
    url: string;
    alt: string;
    caption: string | null;
    isCover: boolean;
  }>;
  technologies: string[];
}

function parseJsonStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
}

function mapProjectRecord(project: {
  id: string;
  slug: string;
  number: string;
  title: string;
  category: string;
  summary: string;
  overview: string;
  sectionType: ProjectSection;
  layoutSize: string | null;
  role: string | null;
  year: string | null;
  githubUrl: string | null;
  demoUrl: string | null;
  highlights: unknown;
  challenges: string | null;
  solutions: string | null;
  outcomes: string | null;
  images: Array<{
    id: string;
    storagePath: string;
    alt: string;
    caption: string | null;
    isCover: boolean;
  }>;
  technologies: Array<{
    technology: { name: string };
  }>;
}): PublicProjectCardData {
  const gallery = project.images.map((img) => ({
    id: img.id,
    url: getPortfolioMediaPublicUrl(img.storagePath),
    alt: img.alt,
    caption: img.caption,
    isCover: img.isCover,
  }));

  const cover = gallery.find((g) => g.isCover) ?? gallery[0];

  return {
    id: project.id,
    slug: project.slug,
    number: project.number,
    title: project.title,
    category: project.category,
    summary: project.summary,
    overview: project.overview,
    sectionType: project.sectionType,
    layoutSize: project.layoutSize,
    role: project.role,
    year: project.year,
    githubUrl: project.githubUrl,
    demoUrl: project.demoUrl,
    highlights: parseJsonStringArray(project.highlights),
    challenges: project.challenges,
    solutions: project.solutions,
    outcomes: project.outcomes,
    coverUrl: cover?.url ?? "/images/works/fintrack.png",
    coverAlt: cover?.alt ?? `${project.title} preview`,
    gallery,
    technologies: project.technologies.map((pt) => pt.technology.name),
  };
}

export async function getPublicSiteSettings(): Promise<Record<string, string>> {
  const rows = await prisma.siteSetting.findMany();
  const map: Record<string, string> = {};
  for (const row of rows) {
    map[row.key] = row.value;
  }
  return map;
}

export async function getPublicShellData() {
  if (process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD) {
    return {
      profile: null,
      socialLinks: [],
      settings: {} as Record<string, string>,
    };
  }

  try {
    await prisma.$connect();
    const [profile, socialLinks, settings] = await Promise.all([
      prisma.profile.findFirst({ orderBy: { createdAt: "asc" } }),
      prisma.socialLink.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
      getPublicSiteSettings(),
    ]);

    return {
      profile,
      socialLinks,
      settings,
    };
  } catch {
    return {
      profile: null,
      socialLinks: [],
      settings: {} as Record<string, string>,
    };
  }
}

export async function getPublicHomepageData() {
  await prisma.$connect();
  const [
    profile,
    publishedProjects,
    skillCategories,
    experiences,
    educations,
    certificates,
    socialLinks,
    settings,
  ] = await Promise.all([
    prisma.profile.findFirst({
      orderBy: { createdAt: "asc" },
      include: {
        portraits: {
          orderBy: { sortOrder: "asc" },
        },
      },
    }),
    prisma.project.findMany({
      where: { status: ContentStatus.PUBLISHED },
      orderBy: { sortOrder: "asc" },
      include: {
        images: { orderBy: { sortOrder: "asc" } },
        technologies: {
          orderBy: { sortOrder: "asc" },
          include: { technology: true },
        },
      },
    }),
    prisma.skillCategory.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        skills: {
          where: { status: ContentStatus.PUBLISHED },
          orderBy: { sortOrder: "asc" },
        },
      },
    }),
    prisma.experience.findMany({
      where: { isPublished: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.education.findMany({
      where: { isPublished: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.certificate.findMany({
      where: { isPublished: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.socialLink.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    }),
    getPublicSiteSettings(),
  ]);

  const mappedProjects = publishedProjects.map(mapProjectRecord);
  const selectedWorks = mappedProjects.filter(
    (p) => p.sectionType === ProjectSection.SELECTED_WORK
  );
  const playgroundWorks = mappedProjects.filter(
    (p) => p.sectionType === ProjectSection.PLAYGROUND
  );

  const portraits: PublicPortrait[] = (profile?.portraits ?? []).map((p) => ({
    id: p.id,
    url: getPortfolioMediaPublicUrl(p.storagePath),
    alt: p.alt,
    caption: p.caption ?? "",
  }));

  return {
    profile: profile
      ? {
          ...profile,
          cvUrl: profile.cvPath
            ? getPortfolioMediaPublicUrl(profile.cvPath)
            : null,
          portraits,
        }
      : null,
    selectedWorks,
    playgroundWorks,
    skillCategories: skillCategories.filter((cat) => cat.skills.length > 0),
    experiences: experiences.map((exp) => ({
      ...exp,
      responsibilities: parseJsonStringArray(exp.responsibilities),
    })),
    educations,
    certificates,
    socialLinks,
    settings,
  };
}

export async function getPublicPublishedProjectSlugs(): Promise<string[]> {
  const rows = await prisma.project.findMany({
    where: { status: ContentStatus.PUBLISHED },
    select: { slug: true },
  });
  return rows.map((r) => r.slug);
}

export async function getPublicProjectBySlug(slug: string) {
  const allPublished = await prisma.project.findMany({
    where: { status: ContentStatus.PUBLISHED },
    orderBy: { sortOrder: "asc" },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      technologies: {
        orderBy: { sortOrder: "asc" },
        include: { technology: true },
      },
    },
  });

  const index = allPublished.findIndex((p) => p.slug === slug);
  if (index === -1) {
    return null;
  }

  const project = mapProjectRecord(allPublished[index]);
  const previous = index > 0 ? mapProjectRecord(allPublished[index - 1]) : null;
  const next =
    index < allPublished.length - 1
      ? mapProjectRecord(allPublished[index + 1])
      : null;

  return {
    project,
    previous,
    next,
  };
}
