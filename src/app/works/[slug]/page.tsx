import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectDetail } from "@/components/projects/ProjectDetail";
import {
  getPublicProjectBySlug,
  getPublicPublishedProjectSlugs,
} from "@/lib/services/public-portfolio";

export const revalidate = 60;
export const dynamicParams = true;

interface WorkDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = await getPublicPublishedProjectSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: WorkDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const result = await getPublicProjectBySlug(slug);

  if (!result) {
    return {
      title: "Project Not Found",
    };
  }

  const { project } = result;
  return {
    title: project.title,
    description: project.summary,
    openGraph: {
      title: project.title,
      description: project.summary,
      images: [
        {
          url: project.coverUrl,
          alt: project.coverAlt,
        },
      ],
    },
  };
}

export default async function WorkDetailPage({ params }: WorkDetailPageProps) {
  const { slug } = await params;
  const result = await getPublicProjectBySlug(slug);

  if (!result) {
    notFound();
  }

  return (
    <ProjectDetail
      project={result.project}
      previous={result.previous}
      next={result.next}
    />
  );
}
