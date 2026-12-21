import { ArrowUpRight, FileText, GraduationCap } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { PortraitGallery } from "@/components/sections/PortraitGallery";
import { EditorialLink } from "@/components/ui/Button";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { PublicPortrait } from "@/lib/services/public-portfolio";

interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
  note: string | null;
}

interface AboutProps {
  indexLabel: string;
  title: string;
  supportingTagline: string;
  aboutBio: string;
  fieldNoteLabel: string;
  fieldNoteText: string;
  cvUrl: string | null;
  portraits: PublicPortrait[];
  educations: EducationItem[];
}

export function About({
  indexLabel,
  title,
  supportingTagline,
  aboutBio,
  fieldNoteLabel,
  fieldNoteText,
  cvUrl,
  portraits,
  educations,
}: AboutProps) {
  return (
    <section
      id="about"
      tabIndex={-1}
      className="border-t border-border-subtle py-24 md:py-32 lg:py-40"
    >
      <Container className="space-y-14 md:space-y-20">
        <Reveal>
          <SectionHeading
            indexLabel={indexLabel}
            title={title}
            description={supportingTagline}
          />
        </Reveal>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5" delay={0.05}>
            <PortraitGallery portraits={portraits} />
          </Reveal>

          <Reveal
            className="flex flex-col justify-between gap-10 lg:col-span-7"
            delay={0.12}
          >
            <MarkdownContent content={aboutBio} />

            <div className="space-y-1.5 border-y border-border-subtle py-6">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-accent">
                {fieldNoteLabel}
              </p>
              <p className="text-sm text-secondary">{fieldNoteText}</p>
            </div>

            <div className="space-y-6">
              {educations.length > 0 ? (
                <>
                  <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-muted">
                    <GraduationCap
                      className="h-4 w-4 text-accent"
                      aria-hidden="true"
                    />
                    <span>Education</span>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {educations.map((edu) => (
                      <div
                        key={edu.id}
                        className="space-y-2 rounded-[6px] border border-border-subtle bg-surface p-5"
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
                        {edu.note ? (
                          <p className="text-xs leading-relaxed text-muted">
                            {edu.note}
                          </p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </>
              ) : null}

              {cvUrl ? (
                <div className="pt-2">
                  <EditorialLink href={cvUrl} external variant="secondary">
                    <FileText className="h-4 w-4" aria-hidden="true" />
                    <span>Download Full CV</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </EditorialLink>
                </div>
              ) : null}
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
