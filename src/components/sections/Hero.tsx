import { ArrowDown, ArrowUpRight, FileText } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/SocialIcons";
import { Container } from "@/components/layout/Container";
import { EditorialLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { profile } from "@/data/profile";

export function Hero() {
  return (
    <section
      id="home"
      tabIndex={-1}
      className="relative flex min-h-[calc(100svh-1rem)] flex-col justify-between pb-14 pt-32 md:pb-20 md:pt-40 lg:pt-44"
    >
      <Container className="flex flex-1 flex-col justify-between gap-16">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end">
          <div className="space-y-8 lg:col-span-9">
            <Reveal immediate delay={0.04}>
              <p className="inline-flex items-center gap-3 text-xs font-medium uppercase tracking-[0.22em] text-accent">
                <span className="h-[1px] w-8 bg-accent" aria-hidden="true" />
                <span>{profile.greetingLabel}</span>
              </p>
            </Reveal>

            <Reveal immediate delay={0.1}>
              <h1 className="type-hero font-bold text-primary">
                Building things that make{" "}
                <span className="text-accent">life easier.</span>
              </h1>
            </Reveal>

            <Reveal immediate delay={0.16}>
              <p className="max-w-2xl text-lg leading-relaxed text-secondary md:text-xl">
                {profile.heroDescription}
              </p>
            </Reveal>

            <Reveal immediate delay={0.22}>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <EditorialLink href="#works" variant="primary">
                  <span>Explore My Work</span>
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </EditorialLink>

                <EditorialLink href="#about" variant="secondary">
                  <span>More About Me</span>
                  <ArrowDown
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5"
                    aria-hidden="true"
                  />
                </EditorialLink>

                <EditorialLink href={profile.cvUrl} external variant="ghost">
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  <span>Download CV</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </EditorialLink>
              </div>
            </Reveal>
          </div>

          {/* Editorial numerical & metadata column */}
          <Reveal
            immediate
            delay={0.24}
            className="hidden lg:col-span-3 lg:flex lg:flex-col lg:items-end lg:justify-between lg:gap-10 lg:border-l lg:border-border-subtle lg:pl-8"
          >
            <span
              aria-hidden="true"
              className="font-display text-7xl font-bold leading-none tracking-tighter text-numeral/45 select-none"
            >
              01
            </span>
            <div className="space-y-4 text-right">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
                  Identity
                </p>
                <p className="mt-1 text-sm text-primary">
                  Full-Stack Developer &amp; Data Builder
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
                  Based in
                </p>
                <p className="mt-1 text-sm text-primary">{profile.location}</p>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Bottom metadata bar */}
        <Reveal immediate delay={0.28}>
          <div className="flex flex-col justify-between gap-6 border-t border-border-subtle pt-6 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-xs uppercase tracking-[0.15em] text-muted">
              <span>
                Location:{" "}
                <strong className="font-medium text-primary">
                  {profile.location}
                </strong>
              </span>
              <span>
                Status:{" "}
                <strong className="font-medium text-primary">
                  {profile.status}
                </strong>
              </span>
            </div>

            <div className="flex items-center gap-5">
              <a
                href={profile.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-secondary transition-colors hover:text-accent"
              >
                <GitHubIcon className="h-4 w-4" />
                <span>GitHub</span>
              </a>
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-secondary transition-colors hover:text-accent"
              >
                <LinkedInIcon className="h-4 w-4" />
                <span>LinkedIn</span>
              </a>
              <a
                href="#works"
                className="hidden items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-muted transition-colors hover:text-primary sm:inline-flex"
              >
                <span>Scroll</span>
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
