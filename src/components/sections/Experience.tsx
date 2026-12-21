import { ArrowUpRight, Award } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

interface ExperienceRecord {
  id: string;
  role: string;
  company: string;
  period: string;
  responsibilities: string[];
}

interface CertificateRecord {
  id: string;
  title: string;
  issuer: string;
  year: string;
  credentialUrl: string;
}

interface ExperienceProps {
  indexLabel: string;
  title: string;
  description: string;
  credentialsTitle: string;
  experiences: ExperienceRecord[];
  certificates: CertificateRecord[];
}

export function Experience({
  indexLabel,
  title,
  description,
  credentialsTitle,
  experiences,
  certificates,
}: ExperienceProps) {
  if (experiences.length === 0 && certificates.length === 0) return null;

  return (
    <section
      id="experience"
      tabIndex={-1}
      className="border-t border-border-subtle py-24 md:py-32 lg:py-40"
    >
      <Container className="space-y-20 md:space-y-24">
        <Reveal>
          <SectionHeading
            indexLabel={indexLabel}
            title={title}
            description={description}
          />
        </Reveal>

        {experiences.length > 0 ? (
          <ol className="relative space-y-10 border-l border-border-subtle pl-6 sm:pl-10">
            {experiences.map((item, index) => (
              <Reveal key={item.id} delay={index * 0.06}>
                <li className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[31px] top-2 h-2.5 w-2.5 rounded-full border border-border-subtle bg-surface sm:-left-[47px]"
                  />

                  <div className="rounded-[6px] border border-border-subtle bg-surface p-6 transition-colors duration-200 hover:border-primary/30 md:p-8">
                    <div className="grid grid-cols-1 gap-4 border-b border-border-subtle pb-5 md:grid-cols-12 md:items-baseline">
                      <div className="space-y-1 md:col-span-8">
                        <h3 className="font-display text-xl font-semibold text-primary md:text-2xl">
                          {item.role}
                        </h3>
                        <p className="text-sm font-medium uppercase tracking-[0.12em] text-secondary">
                          {item.company}
                        </p>
                      </div>

                      <div className="md:col-span-4 md:text-right">
                        <span className="inline-block rounded-[4px] border border-border-subtle bg-[#141414] px-3 py-1 text-xs font-medium uppercase tracking-[0.12em] text-muted">
                          {item.period}
                        </span>
                      </div>
                    </div>

                    <ul className="mt-5 space-y-3">
                      {item.responsibilities.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-3 text-sm leading-relaxed text-secondary md:text-base"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-accent"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
        ) : null}

        {certificates.length > 0 ? (
          <Reveal>
            <div className="space-y-8 border-t border-border-subtle pt-14">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div className="space-y-2">
                  <p className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-accent">
                    <Award className="h-4 w-4" aria-hidden="true" />
                    <span>Credentials &amp; Certifications</span>
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-primary md:text-3xl">
                    {credentialsTitle}
                  </h3>
                </div>
                <p className="text-xs font-medium uppercase tracking-[0.15em] text-muted">
                  {certificates.length} Credentials
                </p>
              </div>

              <ul className="divide-y divide-border-subtle border-y border-border-subtle">
                {certificates.map((cert) => (
                  <li key={cert.id}>
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group grid min-h-[56px] grid-cols-1 gap-2 py-4 transition-colors hover:bg-surface sm:grid-cols-12 sm:items-center sm:gap-4 sm:px-3"
                    >
                      <span className="font-display text-sm font-semibold text-numeral transition-colors group-hover:text-accent sm:col-span-1">
                        {cert.year}
                      </span>
                      <span className="text-sm font-medium text-primary transition-colors group-hover:text-accent sm:col-span-6 md:text-base">
                        {cert.title}
                      </span>
                      <span className="text-xs uppercase tracking-[0.12em] text-muted sm:col-span-3">
                        {cert.issuer}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-[0.14em] text-secondary transition-colors group-hover:text-accent sm:col-span-2 sm:justify-end">
                        <span>Verify</span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        ) : null}
      </Container>
    </section>
  );
}
