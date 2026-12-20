import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ProjectItem } from "@/data/projects";
import { cn } from "@/lib/utils";

interface ProjectCardProps {
  project: ProjectItem;
  priority?: boolean;
  className?: string;
  aspectClass?: string;
}

export function ProjectCard({
  project,
  priority = false,
  className,
  aspectClass = "aspect-[16/10]",
}: ProjectCardProps) {
  return (
    <article
      className={cn(
        "group flex flex-col border border-border-subtle bg-surface transition-colors duration-300 hover:border-accent/60 hover:bg-surface-hover rounded-[6px] overflow-hidden",
        className
      )}
    >
      <Link
        href={`/works/${project.slug}`}
        className="flex h-full flex-col focus-visible:outline-offset-[-2px]"
      >
        {/* Cover preview */}
        <div
          className={cn(
            "relative w-full overflow-hidden border-b border-border-subtle bg-[#141414]",
            aspectClass
          )}
        >
          <Image
            src={project.image}
            alt={project.imageAlt}
            fill
            priority={priority}
            loading={priority ? "eager" : "lazy"}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 60vw, 55vw"
            className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </div>

        {/* Card editorial content */}
        <div className="flex flex-1 flex-col justify-between gap-6 p-6 md:p-8">
          <div className="space-y-4">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
                {project.category}
              </span>
              <span className="font-display text-2xl font-bold tracking-tight text-numeral transition-colors duration-200 group-hover:text-accent">
                {project.number}
              </span>
            </div>

            <h3 className="type-project font-semibold text-primary transition-colors duration-200 group-hover:text-accent">
              {project.title}
            </h3>

            <p className="text-sm leading-relaxed text-secondary md:text-base">
              {project.summary}
            </p>
          </div>

          <div className="flex flex-col gap-5 border-t border-border-subtle pt-5 sm:flex-row sm:items-end sm:justify-between">
            <ul
              aria-label={`Technologies used in ${project.title}`}
              className="flex flex-wrap gap-2"
            >
              {project.tech.map((item) => (
                <li
                  key={item}
                  className="rounded-[4px] border border-border-subtle bg-[#141414] px-2.5 py-1 text-xs font-medium text-secondary"
                >
                  {item}
                </li>
              ))}
            </ul>

            <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-primary transition-colors group-hover:text-accent">
              <span>View Project</span>
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
