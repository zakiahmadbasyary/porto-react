import { ArrowDown, ArrowUpRight, ExternalLink, FileText, Mail } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { EditorialLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/SocialIcons";

interface HeroSocialLink {
  id: string;
  platform: string;
  label: string;
  url: string;
  iconName: string | null;
}

interface HeroProps {
  greetingLabel: string;
  tagline: string;
  heroDescription: string;
  identityLabel: string;
  location: string;
  status: string;
  cvUrl: string | null;
  socialLinks: HeroSocialLink[];
}

function renderTaglineWithAccent(tagline: string) {
  const words = tagline.trim().split(/\s+/);
  if (words.length <= 2) {
    return <span className="text-accent">{tagline}</span>;
  }
  const splitIndex = words.length - 2;
  const lead = words.slice(0, splitIndex).join(" ");
  const accent = words.slice(splitIndex).join(" ");
  return (
    <>
      {lead} <span className="text-accent">{accent}</span>
    </>
  );
}

function renderSocialIcon(iconName: string | null, platform: string) {
  if (iconName === "GitHubIcon" || platform === "github") {
    return <GitHubIcon className="h-4 w-4" />;
  }
  if (iconName === "LinkedInIcon" || platform === "linkedin") {
    return <LinkedInIcon className="h-4 w-4" />;
  }
  if (iconName === "Mail" || platform === "email") {
    return <Mail className="h-4 w-4" aria-hidden="true" />;
  }
  return <ExternalLink className="h-4 w-4" aria-hidden="true" />;
}

export function Hero({
  greetingLabel,
  tagline,
  heroDescription,
  identityLabel,
  location,
  status,
  cvUrl,
  socialLinks,
}: HeroProps) {
  const profileLinks = socialLinks.filter((link) => link.platform !== "cv");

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
                <span>{greetingLabel}</span>
              </p>
            </Reveal>

            <Reveal immediate delay={0.1}>
              <h1 className="type-hero font-bold text-primary">
                {renderTaglineWithAccent(tagline)}
              </h1>
            </Reveal>

            <Reveal immediate delay={0.16}>
              <p className="max-w-2xl text-lg leading-relaxed text-secondary md:text-xl">
                {heroDescription}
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

                {cvUrl ? (
                  <EditorialLink href={cvUrl} external variant="ghost">
                    <FileText className="h-4 w-4" aria-hidden="true" />
                    <span>Download CV</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </EditorialLink>
                ) : null}
              </div>
            </Reveal>
          </div>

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
                <p className="mt-1 text-sm text-primary">{identityLabel}</p>
              </div>
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
                  Based in
                </p>
                <p className="mt-1 text-sm text-primary">{location}</p>
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal immediate delay={0.28}>
          <div className="flex flex-col justify-between gap-6 border-t border-border-subtle pt-6 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-xs uppercase tracking-[0.15em] text-muted">
              <span>
                Location:{" "}
                <strong className="font-medium text-primary">{location}</strong>
              </span>
              <span>
                Status:{" "}
                <strong className="font-medium text-primary">{status}</strong>
              </span>
            </div>

            <div className="flex items-center gap-5">
              {profileLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target={link.url.startsWith("mailto:") ? undefined : "_blank"}
                  rel={
                    link.url.startsWith("mailto:")
                      ? undefined
                      : "noopener noreferrer"
                  }
                  className="inline-flex min-h-[36px] items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-secondary transition-colors hover:text-accent"
                >
                  {renderSocialIcon(link.iconName, link.platform)}
                  <span>{link.label}</span>
                </a>
              ))}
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
