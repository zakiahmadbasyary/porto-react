import { ArrowUpRight, ExternalLink, Mail } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { ContactForm } from "@/components/sections/ContactForm";
import { EditorialLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/SocialIcons";

interface ContactSocialLink {
  id: string;
  platform: string;
  label: string;
  url: string;
  iconName: string | null;
}

interface ContactProps {
  indexLabel: string;
  title: string;
  description: string;
  ctaLabel: string;
  email: string;
  location: string;
  timezone: string;
  socialLinks: ContactSocialLink[];
}

function renderIcon(iconName: string | null, platform: string) {
  if (iconName === "GitHubIcon" || platform === "github") {
    return <GitHubIcon className="h-4 w-4" />;
  }
  if (iconName === "LinkedInIcon" || platform === "linkedin") {
    return <LinkedInIcon className="h-4 w-4" />;
  }
  return <ExternalLink className="h-4 w-4" aria-hidden="true" />;
}

export function Contact({
  indexLabel,
  title,
  description,
  ctaLabel,
  email,
  location,
  timezone,
  socialLinks,
}: ContactProps) {
  const externalProfiles = socialLinks.filter(
    (link) => link.platform !== "email" && !link.url.startsWith("mailto:")
  );

  return (
    <section
      id="contact"
      tabIndex={-1}
      className="border-t border-border-subtle py-24 md:py-32 lg:py-40"
    >
      <Container>
        <Reveal>
          <div className="grid grid-cols-1 gap-12 rounded-[8px] border border-border-subtle bg-surface p-8 md:p-12 lg:grid-cols-12 lg:items-start lg:p-16">
            <div className="space-y-8 lg:col-span-7">
              <div className="space-y-5">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">
                  {indexLabel}
                </p>

                <h2 className="type-section font-semibold text-primary">
                  {title}
                </h2>

                <p className="max-w-xl text-base leading-relaxed text-secondary md:text-lg">
                  {description}
                </p>
              </div>

              <ContactForm />
            </div>

            <div className="space-y-8 border-t border-border-subtle pt-8 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
                  Direct Email
                </p>
                <a
                  href={`mailto:${email}`}
                  className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-primary transition-colors hover:text-accent md:text-base"
                >
                  <Mail className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>{email}</span>
                </a>
                <div className="mt-4">
                  <EditorialLink href={`mailto:${email}`} variant="secondary">
                    <span>{ctaLabel} via Email</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </EditorialLink>
                </div>
              </div>

              {externalProfiles.length > 0 ? (
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
                    Profiles
                  </p>
                  <div className="mt-2 flex flex-wrap gap-3">
                    {externalProfiles.map((link) => (
                      <a
                        key={link.id}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] items-center gap-2 rounded-[6px] border border-border-subtle bg-[#141414] px-3.5 py-2 text-xs font-medium uppercase tracking-[0.12em] text-secondary transition-colors hover:border-accent/60 hover:text-accent"
                      >
                        {renderIcon(link.iconName, link.platform)}
                        <span>{link.label}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}

              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
                  Location
                </p>
                <p className="mt-1 text-sm text-primary">
                  {location} ({timezone})
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
