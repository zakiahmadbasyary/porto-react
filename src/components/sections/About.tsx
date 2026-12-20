import { ArrowUpRight, FileText, GraduationCap } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { PortraitGallery } from "@/components/sections/PortraitGallery";
import { EditorialLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { profile } from "@/data/profile";

export function About() {
  return (
    <section
      id="about"
      tabIndex={-1}
      className="border-t border-border-subtle py-24 md:py-32 lg:py-40"
    >
      <Container className="space-y-14 md:space-y-20">
        <Reveal>
          <SectionHeading
            indexLabel="02 / About"
            title="A little about me."
            description={profile.supportingTagline}
          />
        </Reveal>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Portrait column */}
          <Reveal className="lg:col-span-5" delay={0.05}>
            <PortraitGallery />
          </Reveal>

          {/* Editorial bio column */}
          <Reveal
            className="flex flex-col justify-between gap-10 lg:col-span-7"
            delay={0.12}
          >
            <div className="space-y-6 text-base leading-relaxed text-secondary md:text-lg">
              <p className="text-xl font-medium leading-snug text-primary md:text-2xl">
                I&apos;m Zaki, a Data Analyst and Web Developer who enjoys
                turning raw data and ideas into clear, practical solutions.
              </p>

              <p>
                My work sits at the intersection of data analytics, machine
                learning, and web development — from preprocessing datasets,
                running exploratory analysis, and building interactive
                dashboards to developing responsive web applications.
              </p>

              <p>
                I enjoy working across the full flow of a problem: exploring
                data with Python and SQL, visualizing insights in Tableau,
                training computer vision and NLP models, and building clean
                interfaces on the web.
              </p>

              <p>
                For me, good work isn&apos;t just about writing code or
                training models. It&apos;s about making insights and tools
                genuinely useful.
              </p>
            </div>

            {/* Personal note + SVG signature */}
            <div className="flex flex-col justify-between gap-6 border-y border-border-subtle py-6 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-accent">
                  Field Note
                </p>
                <p className="text-sm text-secondary">
                  Casual, practical, and endlessly curious about software,
                  data, and product craft.
                </p>
              </div>

              <svg
                aria-label="Zaki Ahmad Basyary signature mark"
                role="img"
                viewBox="0 0 180 56"
                className="h-12 w-36 shrink-0 text-primary"
                fill="none"
              >
                <path
                  d="M12 42 L44 12 L24 12 M16 28 L46 28 M52 40 C58 18 72 16 74 36 C75 44 84 22 92 18 L92 42 M92 30 L110 16 M96 28 L114 42 M126 42 L134 14 L144 42 M128 32 L142 32 M152 38 C160 38 168 35 172 28"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Verified Education + CV CTA */}
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-muted">
                <GraduationCap className="h-4 w-4 text-accent" aria-hidden="true" />
                <span>Education</span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {profile.education.map((edu) => (
                  <div
                    key={edu.institution}
                    className="rounded-[6px] border border-border-subtle bg-surface p-5 space-y-2"
                  >
                    <p className="text-xs font-medium uppercase tracking-[0.14em] text-accent">
                      {edu.period}
                    </p>
                    <h3 className="font-display text-lg font-semibold text-primary">
                      {edu.degree}
                    </h3>
                    <p className="text-sm font-medium text-secondary">
                      {edu.institution}
                    </p>
                    <p className="text-xs leading-relaxed text-muted">
                      {edu.note}
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <EditorialLink href={profile.cvUrl} external variant="secondary">
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  <span>Download Full CV</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </EditorialLink>
              </div>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
