import { ArrowUpRight, Mail } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/SocialIcons";
import { Container } from "@/components/layout/Container";
import { EditorialLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { profile } from "@/data/profile";

export function Contact() {
  return (
    <section
      id="contact"
      tabIndex={-1}
      className="border-t border-border-subtle py-24 md:py-32 lg:py-40"
    >
      <Container>
        <Reveal>
          <div className="grid grid-cols-1 gap-12 rounded-[8px] border border-border-subtle bg-surface p-8 md:p-12 lg:grid-cols-12 lg:items-end lg:p-16">
            <div className="space-y-6 lg:col-span-8">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">
                06 / Contact
              </p>

              <h2 className="type-section font-semibold text-primary">
                Have something in mind?
              </h2>

              <p className="max-w-xl text-base leading-relaxed text-secondary md:text-lg">
                Got an interesting idea, a project, or just want to talk about
                technology? My inbox is always open.
              </p>

              <div className="pt-2">
                <EditorialLink
                  href={`mailto:${profile.email}`}
                  variant="primary"
                >
                  <span>Let&apos;s Talk</span>
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </EditorialLink>
              </div>
            </div>

            <div className="space-y-6 border-t border-border-subtle pt-8 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
                  Direct Email
                </p>
                <a
                  href={`mailto:${profile.email}`}
                  className="mt-1.5 inline-flex items-center gap-2 text-sm font-medium text-primary transition-colors hover:text-accent md:text-base"
                >
                  <Mail className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>{profile.email}</span>
                </a>
              </div>

              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
                  Profiles
                </p>
                <div className="mt-2 flex flex-wrap gap-3">
                  <a
                    href={profile.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-[6px] border border-border-subtle bg-[#141414] px-3.5 py-2 text-xs font-medium uppercase tracking-[0.12em] text-secondary transition-colors hover:border-accent/60 hover:text-accent"
                  >
                    <GitHubIcon className="h-4 w-4" />
                    <span>GitHub</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>

                  <a
                    href={profile.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-[6px] border border-border-subtle bg-[#141414] px-3.5 py-2 text-xs font-medium uppercase tracking-[0.12em] text-secondary transition-colors hover:border-accent/60 hover:text-accent"
                  >
                    <LinkedInIcon className="h-4 w-4" />
                    <span>LinkedIn</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
                  Location
                </p>
                <p className="mt-1 text-sm text-primary">
                  {profile.location} ({profile.timezone})
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
