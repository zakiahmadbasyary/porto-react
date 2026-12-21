"use server";

import { ContentStatus, Prisma, ProjectSection } from "@prisma/client";
import { requireAdmin } from "@/lib/auth/admin";
import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/lib/services/admin-cms";
import { revalidatePortfolio } from "@/lib/services/revalidate";
import { uploadPortfolioMedia } from "@/lib/storage";
import type { ContentStatusValue } from "@/lib/types/cms";
import {
  contentStatusSchema,
  parseBulletLines,
  projectImageSchema,
  projectSchema,
  slugify,
  technologySchema,
} from "@/lib/validations/cms";

export async function saveTechnologyAction(
  id: string | null,
  payload: Record<string, unknown>
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = technologySchema.safeParse(payload);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid technology input.",
      };
    }

    const slug = parsed.data.slug || slugify(parsed.data.name);
    if (!slug) {
      return { ok: false, error: "Could not derive a valid slug." };
    }

    const data = {
      name: parsed.data.name,
      slug,
      category: parsed.data.category ?? null,
    };

    if (id) {
      await prisma.technology.update({ where: { id }, data });
    } else {
      await prisma.technology.create({ data });
    }

    revalidatePortfolio();
    return {
      ok: true,
      message: id ? "Technology updated." : "Technology created.",
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save technology.",
    };
  }
}

export async function deleteTechnologyAction(
  id: string
): Promise<ActionResult> {
  try {
    await requireAdmin();
    await prisma.technology.delete({ where: { id } });
    revalidatePortfolio();
    return { ok: true, message: "Technology deleted." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete technology.",
    };
  }
}

export async function saveProjectAction(
  id: string | null,
  payload: Record<string, unknown>
): Promise<ActionResult<{ id: string; slug: string }>> {
  try {
    await requireAdmin();
    const parsed = projectSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid project input.",
      };
    }

    const existingBySlug = await prisma.project.findUnique({
      where: { slug: parsed.data.slug },
      select: { id: true, publishedAt: true },
    });

    if (existingBySlug && existingBySlug.id !== id) {
      return {
        ok: false,
        error: `Slug "${parsed.data.slug}" is already used by another project.`,
      };
    }

    const highlightsList = parseBulletLines(parsed.data.highlightsText);
    const highlightsValue =
      highlightsList.length > 0
        ? (highlightsList as Prisma.InputJsonValue)
        : Prisma.DbNull;

    let previousPublishedAt: Date | null = null;
    if (id) {
      const existing = await prisma.project.findUnique({
        where: { id },
        select: { publishedAt: true },
      });
      previousPublishedAt = existing?.publishedAt ?? null;
    }

    const publishedAt =
      parsed.data.status === ContentStatus.PUBLISHED
        ? previousPublishedAt ?? new Date()
        : previousPublishedAt;

    const baseData = {
      slug: parsed.data.slug,
      number: parsed.data.number,
      title: parsed.data.title,
      category: parsed.data.category,
      summary: parsed.data.summary,
      overview: parsed.data.overview,
      sectionType: parsed.data.sectionType,
      layoutSize: parsed.data.layoutSize ?? null,
      role: parsed.data.role ?? null,
      year: parsed.data.year ?? null,
      githubUrl: parsed.data.githubUrl ?? null,
      demoUrl: parsed.data.demoUrl ?? null,
      highlights: highlightsValue,
      challenges: parsed.data.challenges ?? null,
      solutions: parsed.data.solutions ?? null,
      outcomes: parsed.data.outcomes ?? null,
      status: parsed.data.status,
      featured: parsed.data.featured,
      sortOrder: parsed.data.sortOrder,
      publishedAt,
    };

    const techIds = parsed.data.technologyIds;

    const saved = await prisma.$transaction(async (tx) => {
      const projectRecord = id
        ? await tx.project.update({ where: { id }, data: baseData })
        : await tx.project.create({ data: baseData });

      await tx.projectTechnology.deleteMany({
        where: { projectId: projectRecord.id },
      });

      if (techIds.length > 0) {
        await tx.projectTechnology.createMany({
          data: techIds.map((technologyId, index) => ({
            projectId: projectRecord.id,
            technologyId,
            sortOrder: index + 1,
          })),
        });
      }

      return projectRecord;
    });

    revalidatePortfolio(saved.slug);
    return {
      ok: true,
      message: id ? "Project updated." : "Project created.",
      data: { id: saved.id, slug: saved.slug },
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save project.",
    };
  }
}

export async function updateProjectStatusAction(
  id: string,
  status: ContentStatusValue
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsedStatus = contentStatusSchema.safeParse(status);
    if (!parsedStatus.success) {
      return { ok: false, error: "Invalid project status." };
    }

    const existing = await prisma.project.findUnique({
      where: { id },
      select: { slug: true, publishedAt: true },
    });
    if (!existing) {
      return { ok: false, error: "Project not found." };
    }

    await prisma.project.update({
      where: { id },
      data: {
        status: parsedStatus.data,
        publishedAt:
          parsedStatus.data === ContentStatus.PUBLISHED
            ? existing.publishedAt ?? new Date()
            : existing.publishedAt,
      },
    });

    revalidatePortfolio(existing.slug);
    return {
      ok: true,
      message: `Project status updated to ${parsedStatus.data}.`,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update status.",
    };
  }
}

export async function deleteProjectAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    const deleted = await prisma.project.delete({
      where: { id },
      select: { slug: true },
    });
    revalidatePortfolio(deleted.slug);
    return { ok: true, message: "Project deleted." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete project.",
    };
  }
}

export async function addProjectImageAction(
  formData: FormData
): Promise<ActionResult> {
  try {
    const admin = await requireAdmin();
    const projectId = String(formData.get("projectId") ?? "");

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true, slug: true, sectionType: true },
    });
    if (!project) {
      return { ok: false, error: "Project not found." };
    }

    let storagePath = String(formData.get("storagePath") ?? "").trim();
    const file = formData.get("file");

    if (file instanceof File && file.size > 0) {
      const targetFolder =
        project.sectionType === ProjectSection.PLAYGROUND
          ? "playground"
          : "projects";

      const uploaded = await uploadPortfolioMedia({
        file,
        folder: targetFolder,
        subFolder: project.slug,
        actor: admin,
      });
      storagePath = uploaded.storagePath;
    }

    const parsed = projectImageSchema.safeParse({
      projectId,
      storagePath,
      alt: formData.get("alt"),
      caption: formData.get("caption"),
      isCover: formData.get("isCover") === "true",
      sortOrder: formData.get("sortOrder"),
    });

    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid project image input.",
      };
    }

    await prisma.$transaction(async (tx) => {
      if (parsed.data.isCover) {
        await tx.projectImage.updateMany({
          where: { projectId: project.id },
          data: { isCover: false },
        });
      }

      await tx.projectImage.create({
        data: {
          projectId: project.id,
          storagePath: parsed.data.storagePath,
          alt: parsed.data.alt,
          caption: parsed.data.caption ?? null,
          isCover: parsed.data.isCover,
          sortOrder: parsed.data.sortOrder,
        },
      });
    });

    revalidatePortfolio(project.slug);
    return { ok: true, message: "Project image added." };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error ? err.message : "Failed to add project image.",
    };
  }
}

export async function setProjectCoverImageAction(
  projectId: string,
  imageId: string
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { slug: true },
    });

    await prisma.$transaction([
      prisma.projectImage.updateMany({
        where: { projectId },
        data: { isCover: false },
      }),
      prisma.projectImage.update({
        where: { id: imageId },
        data: { isCover: true },
      }),
    ]);

    revalidatePortfolio(project?.slug);
    return { ok: true, message: "Cover image updated." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to set cover image.",
    };
  }
}

export async function deleteProjectImageAction(
  imageId: string
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const deleted = await prisma.projectImage.delete({
      where: { id: imageId },
      select: { project: { select: { slug: true } } },
    });
    revalidatePortfolio(deleted.project.slug);
    return { ok: true, message: "Project image removed from project." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete project image.",
    };
  }
}
