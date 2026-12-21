import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Experience } from "@/components/sections/Experience";
import { Expertise } from "@/components/sections/Expertise";
import { Hero } from "@/components/sections/Hero";
import { Playground } from "@/components/sections/Playground";
import { SelectedWorks } from "@/components/sections/SelectedWorks";
import { getPublicHomepageData } from "@/lib/services/public-portfolio";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getPublicHomepageData();
  const { profile, settings, socialLinks } = data;

  const greetingLabel =
    profile?.greetingLabel ?? "HELLO, I'M ZAKI — DATA ANALYST & WEB DEVELOPER";
  const tagline = profile?.tagline ?? "Building things that make life easier.";
  const supportingTagline =
    profile?.supportingTagline ??
    "I turn ideas, data, and problems into useful digital products.";
  const heroDescription =
    profile?.heroDescription ??
    "I'm a developer who enjoys turning complex problems into simple, useful digital experiences through code, data, and creativity.";
  const identityLabel =
    profile?.identityLabel ?? "Data Analyst & Web Developer";
  const location = profile?.location ?? "Bandar Lampung, Indonesia";
  const timezone = profile?.timezone ?? "UTC+7";
  const status = profile?.status ?? "Open to collaborate · Data & Web";
  const email = profile?.email ?? "zakibasyary@gmail.com";
  const aboutBio = profile?.aboutBio ?? "";
  const fieldNoteLabel = profile?.fieldNoteLabel ?? "Field Note";
  const fieldNoteText = profile?.fieldNoteText ?? "";

  const heroSocialLinks = socialLinks.filter((link) => link.showInHero);
  const contactSocialLinks = socialLinks.filter((link) => link.showInContact);

  return (
    <>
      <Hero
        greetingLabel={greetingLabel}
        tagline={tagline}
        heroDescription={heroDescription}
        identityLabel={identityLabel}
        location={location}
        status={status}
        cvUrl={profile?.cvUrl ?? null}
        socialLinks={heroSocialLinks}
      />

      <SelectedWorks
        indexLabel={settings["section.works.indexLabel"] ?? "01 / Selected Works"}
        title={settings["section.works.title"] ?? "Selected Works."}
        description={
          settings["section.works.description"] ??
          "A collection of things I've built, explored, and learned along the way."
        }
        projects={data.selectedWorks}
      />

      <About
        indexLabel={settings["section.about.indexLabel"] ?? "02 / About"}
        title={settings["section.about.title"] ?? "A little about me."}
        supportingTagline={supportingTagline}
        aboutBio={aboutBio}
        fieldNoteLabel={fieldNoteLabel}
        fieldNoteText={fieldNoteText}
        cvUrl={profile?.cvUrl ?? null}
        portraits={profile?.portraits ?? []}
        educations={data.educations}
      />

      <Expertise
        indexLabel={settings["section.expertise.indexLabel"] ?? "03 / Expertise"}
        title={settings["section.expertise.title"] ?? "What I work with."}
        description={
          settings["section.expertise.description"] ??
          "Technologies, languages, and analytical tools I use to take products from idea to working system."
        }
        categories={data.skillCategories}
      />

      <Experience
        indexLabel={
          settings["section.experience.indexLabel"] ?? "04 / Experience"
        }
        title={settings["section.experience.title"] ?? "Where I've been."}
        description={
          settings["section.experience.description"] ??
          "Roles and teams where I built internal systems, led analytics, and taught computer engineering fundamentals."
        }
        credentialsTitle={
          settings["section.credentials.title"] ??
          "Verified training & achievements."
        }
        experiences={data.experiences}
        certificates={data.certificates}
      />

      <Playground
        indexLabel={
          settings["section.playground.indexLabel"] ?? "05 / Playground"
        }
        title={settings["section.playground.title"] ?? "Beyond the usual."}
        description={
          settings["section.playground.description"] ??
          "Smaller builds, university experiments, NLP explorations, and community tools created out of curiosity."
        }
        projects={data.playgroundWorks}
      />

      <Contact
        indexLabel={settings["section.contact.indexLabel"] ?? "06 / Contact"}
        title={settings["section.contact.title"] ?? "Have something in mind?"}
        description={
          settings["section.contact.description"] ??
          "Got an interesting idea, a project, or just want to talk about technology? My inbox is always open."
        }
        ctaLabel={settings["section.contact.ctaLabel"] ?? "Let's Talk"}
        email={email}
        location={location}
        timezone={timezone}
        socialLinks={contactSocialLinks}
      />
    </>
  );
}
