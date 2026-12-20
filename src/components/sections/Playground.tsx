import { ArrowUpRight, ExternalLink } from "lucide-react";
import { GitHubIcon } from "@/components/ui/SocialIcons";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { playgroundProjects } from "@/data/projects";

export function Playground() {
  if (playgroundProjects.length === 0) return null;

  return (
    <section
      id="playground"
      tabIndex={-1}
      className="border-t border-border-subtle py-24 md:py-32 lg:py-40"
    >
      <Container className="space-y-14 md:space-y-20">
        <Reveal>
          <SectionHeading
            indexLabel="05 / Playground"
            title="Beyond the usual."
            description="Smaller builds, university experiments, NLP explorations, and community tools created out of curiosity."
          />
        </Reveal>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {playgroundProjects.map((project, index) => (
            <Reveal key={project.slug} delay={index * 0.05}>
              <article className="group flex h-full flex-col justify-between overflow-hidden rounded-[6px] border border-border-subtle bg-surface transition-colors duration-200 hover:border-accent/60 hover:bg-surface-hover">
                <div>
                  <Link
                    href={`/works/${project.slug}`}
                    className="relative block aspect-[16/10] w-full overflow-hidden border-b border-border-subtle bg-[#141414]"
                  >
                    <Image
                      src={project.image}
                      alt={project.imageAlt}
                      fill
                      loading="lazy"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </Link>

                  <div className="space-y-3 p-6">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
                        {project.category}
                      </span>
                      <span className="font-display text-lg font-bold text-numeral group-hover:text-accent">
                        {project.number}
                      </span>
                    </div>

                    <h3 className="font-display text-xl font-semibold text-primary transition-colors group-hover:text-accent">
                      <Link href={`/works/${project.slug}`}>
                        {project.title}
                      </Link>
                    </h3>

                    <p className="text-sm leading-relaxed text-secondary">
                      {project.summary}
                    </p>
                  </div>
                </div>

                <div className="space-y-4 border-t border-border-subtle px-6 py-4">
                  <div className="flex flex-wrap gap-1.5">
                    {project.tech.map((item) => (
                      <span
                        key={item}
                        className="rounded-[4px] border border-border-subtle bg-[#141414] px-2 py-0.5 text-[11px] text-secondary"
                      >
                        {item}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-1 text-xs font-medium uppercase tracking-[0.14em]">
                    <Link
                      href={`/works/${project.slug}`}
                      className="inline-flex items-center gap-1 text-primary transition-colors hover:text-accent"
                    >
                      <span>Details</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>

                    <div className="flex items-center gap-4 text-secondary">
                      {project.github ? (
                        <a
                          href={project.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${project.title} source code on GitHub`}
                          className="inline-flex items-center gap-1 transition-colors hover:text-accent"
                        >
                          <GitHubIcon className="h-3.5 w-3.5" />
                          <span>Code</span>
                        </a>
                      ) : null}
                      {project.demo ? (
                        <a
                          href={project.demo}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${project.title} live demo`}
                          className="inline-flex items-center gap-1 transition-colors hover:text-accent"
                        >
                          <ExternalLink
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          <span>Live</span>
                        </a>
                      ) : null}
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
