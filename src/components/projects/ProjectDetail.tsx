import { ArrowLeft, ArrowRight, ArrowUpRight, ExternalLink } from "lucide-react";
import { GitHubIcon } from "@/components/ui/SocialIcons";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { EditorialLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import type { ProjectItem } from "@/data/projects";

interface ProjectDetailProps {
  project: ProjectItem;
  previous: ProjectItem | null;
  next: ProjectItem | null;
}

export function ProjectDetail({
  project,
  previous,
  next,
}: ProjectDetailProps) {
  return (
    <article className="pb-24 pt-32 md:pb-32 md:pt-40">
      <Container className="space-y-16 md:space-y-24">
        {/* Top back link + header */}
        <header className="space-y-10">
          <Reveal immediate>
            <Link
              href="/#works"
              className="inline-flex min-h-[40px] items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-secondary transition-colors hover:text-accent"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Works</span>
            </Link>
          </Reveal>

          <Reveal immediate delay={0.05}>
            <div className="grid grid-cols-1 gap-8 border-b border-border-subtle pb-10 lg:grid-cols-12 lg:items-end">
              <div className="space-y-5 lg:col-span-8">
                <div className="flex items-center gap-4 text-xs font-medium uppercase tracking-[0.18em]">
                  <span className="font-display text-base font-bold text-accent">
                    {project.number}
                  </span>
                  <span className="text-muted">{project.category}</span>
                </div>

                <h1 className="type-section font-bold text-primary">
                  {project.title}
                </h1>

                <p className="max-w-2xl text-lg leading-relaxed text-secondary md:text-xl">
                  {project.summary}
                </p>
              </div>

              {/* Verified metadata & external links */}
              <div className="flex flex-col gap-6 lg:col-span-4 lg:items-end lg:text-right">
                {(project.role || project.year) ? (
                  <div className="space-y-3">
                    {project.role ? (
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
                          Role
                        </p>
                        <p className="mt-1 text-sm font-medium text-primary">
                          {project.role}
                        </p>
                      </div>
                    ) : null}
                    {project.year ? (
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
                          Year
                        </p>
                        <p className="mt-1 text-sm font-medium text-primary">
                          {project.year}
                        </p>
                      </div>
                    ) : null}
                  </div>
                ) : null}

                <div className="flex flex-wrap gap-3 lg:justify-end">
                  {project.demo ? (
                    <EditorialLink href={project.demo} external variant="primary">
                      <span>Live Demo</span>
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </EditorialLink>
                  ) : null}
                  {project.github ? (
                    <EditorialLink
                      href={project.github}
                      external
                      variant="secondary"
                    >
                      <GitHubIcon className="h-4 w-4" />
                      <span>Repository</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </EditorialLink>
                  ) : null}
                </div>
              </div>
            </div>
          </Reveal>
        </header>

        {/* Project preview */}
        <Reveal immediate delay={0.12}>
          <figure className="overflow-hidden rounded-[8px] border border-border-subtle bg-surface">
            <div className="relative aspect-[16/9] w-full bg-[#141414]">
              <Image
                src={project.image}
                alt={project.imageAlt}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 90vw"
                className="object-cover object-top"
              />
            </div>
            <figcaption className="border-t border-border-subtle px-5 py-3 text-xs uppercase tracking-[0.14em] text-muted">
              Application Preview — {project.title}
            </figcaption>
          </figure>
        </Reveal>

        {/* Editorial Case Study Body */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="space-y-12 lg:col-span-8">
            <Reveal>
              <section className="space-y-4">
                <h2 className="font-display text-2xl font-semibold text-primary md:text-3xl">
                  Overview
                </h2>
                <div className="space-y-4 text-base leading-relaxed text-secondary md:text-lg">
                  {project.overview.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </section>
            </Reveal>

            {project.highlights && project.highlights.length > 0 ? (
              <Reveal delay={0.05}>
                <section className="space-y-4 border-t border-border-subtle pt-10">
                  <h2 className="font-display text-2xl font-semibold text-primary md:text-3xl">
                    Key Implementation &amp; Contributions
                  </h2>
                  <ul className="space-y-3">
                    {project.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-3 text-base leading-relaxed text-secondary"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              </Reveal>
            ) : null}
          </div>

          <aside className="lg:col-span-4">
            <Reveal delay={0.08}>
              <div className="space-y-6 rounded-[6px] border border-border-subtle bg-surface p-6 md:p-8">
                <div className="border-b border-border-subtle pb-4">
                  <p className="text-xs font-medium uppercase tracking-[0.18em] text-accent">
                    Technical Stack
                  </p>
                  <h2 className="mt-1 font-display text-xl font-semibold text-primary">
                    Tools &amp; Technologies
                  </h2>
                </div>

                <ul className="flex flex-wrap gap-2">
                  {project.tech.map((item) => (
                    <li
                      key={item}
                      className="rounded-[4px] border border-border-subtle bg-[#141414] px-3 py-1.5 text-sm text-primary"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </aside>
        </div>

        {/* Previous / Next / Back to Works navigation */}
        <nav
          aria-label="Project navigation"
          className="grid grid-cols-1 gap-4 border-t border-border-subtle pt-12 md:grid-cols-3"
        >
          {previous ? (
            <Link
              href={`/works/${previous.slug}`}
              className="group flex flex-col justify-between gap-2 rounded-[6px] border border-border-subtle bg-surface p-5 transition-colors hover:border-accent/60 hover:bg-surface-hover"
            >
              <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.15em] text-muted group-hover:text-accent">
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Previous Project</span>
              </span>
              <span className="font-display text-lg font-semibold text-primary group-hover:text-accent">
                {previous.number} — {previous.title}
              </span>
            </Link>
          ) : (
            <div className="hidden md:block" />
          )}

          <Link
            href="/#works"
            className="flex min-h-[72px] items-center justify-center rounded-[6px] border border-border-subtle bg-surface px-5 text-xs font-semibold uppercase tracking-[0.16em] text-secondary transition-colors hover:border-primary/40 hover:text-primary"
          >
            Back to All Works
          </Link>

          {next ? (
            <Link
              href={`/works/${next.slug}`}
              className="group flex flex-col justify-between gap-2 rounded-[6px] border border-border-subtle bg-surface p-5 text-right transition-colors hover:border-accent/60 hover:bg-surface-hover"
            >
              <span className="inline-flex items-center justify-end gap-1.5 text-xs uppercase tracking-[0.15em] text-muted group-hover:text-accent">
                <span>Next Project</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="font-display text-lg font-semibold text-primary group-hover:text-accent">
                {next.number} — {next.title}
              </span>
            </Link>
          ) : (
            <div className="hidden md:block" />
          )}
        </nav>
      </Container>
    </article>
  );
}
