import "server-only";
import { prisma } from "@/lib/prisma";

export interface ActionResult<T = undefined> {
  ok: boolean;
  message?: string;
  error?: string;
  data?: T;
}

export async function getAdminProfileData() {
  const profile = await prisma.profile.findFirst({
    orderBy: { createdAt: "asc" },
    include: {
      portraits: {
        orderBy: { sortOrder: "asc" },
      },
    },
  });
  return profile;
}

export async function getAdminProjectsData() {
  const [projects, technologies] = await Promise.all([
    prisma.project.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      include: {
        images: { orderBy: [{ isCover: "desc" }, { sortOrder: "asc" }] },
        technologies: {
          orderBy: { sortOrder: "asc" },
          include: { technology: true },
        },
      },
    }),
    prisma.technology.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: { select: { projects: true } },
      },
    }),
  ]);

  return { projects, technologies };
}

export async function getAdminSkillsData() {
  const categories = await prisma.skillCategory.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      skills: {
        orderBy: { sortOrder: "asc" },
      },
    },
  });
  return categories;
}

export async function getAdminExperiencesData() {
  return prisma.experience.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
}

export async function getAdminEducationsData() {
  return prisma.education.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
}

export async function getAdminCertificatesData() {
  return prisma.certificate.findMany({
    orderBy: [{ sortOrder: "asc" }, { year: "desc" }],
  });
}

export async function getAdminMessagesData() {
  return prisma.message.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function getAdminSettingsData() {
  const [settings, socialLinks] = await Promise.all([
    prisma.siteSetting.findMany({
      orderBy: { key: "asc" },
    }),
    prisma.socialLink.findMany({
      orderBy: { sortOrder: "asc" },
    }),
  ]);
  return { settings, socialLinks };
}
