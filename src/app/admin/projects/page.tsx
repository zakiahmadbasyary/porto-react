import { ProjectsManager } from "@/components/admin/ProjectsManager";
import { requireAdminOrRedirect } from "@/lib/auth/admin";
import { getAdminProjectsData } from "@/lib/services/admin-cms";
import { listPortfolioMedia } from "@/lib/services/media-service";
import { getPortfolioMediaPublicUrl } from "@/lib/storage-url";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  await requireAdminOrRedirect();

  const [{ projects, technologies }, media] = await Promise.all([
    getAdminProjectsData(),
    listPortfolioMedia(),
  ]);

  const mappedProjects = projects.map((project) => ({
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
    highlights: Array.isArray(project.highlights)
      ? project.highlights.filter((h): h is string => typeof h === "string")
      : [],
    challenges: project.challenges,
    solutions: project.solutions,
    outcomes: project.outcomes,
    status: project.status,
    featured: project.featured,
    sortOrder: project.sortOrder,
    technologyIds: project.technologies.map((pt) => pt.technologyId),
    technologyNames: project.technologies.map((pt) => pt.technology.name),
    images: project.images.map((img) => ({
      ...img,
      publicUrl: getPortfolioMediaPublicUrl(img.storagePath),
    })),
  }));

  const mappedTechnologies = technologies.map((tech) => ({
    id: tech.id,
    name: tech.name,
    slug: tech.slug,
    category: tech.category,
    projectsCount: tech._count.projects,
  }));

  return (
    <ProjectsManager
      projects={mappedProjects}
      technologies={mappedTechnologies}
      availableStoragePaths={media.items.map((m) => m.storagePath)}
    />
  );
}
