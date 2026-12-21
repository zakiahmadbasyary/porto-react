import {
  ContentStatus,
  Prisma,
  PrismaClient,
  ProjectSection,
} from "@prisma/client";
import { certificates } from "../src/data/certificates";
import { experiences } from "../src/data/experience";
import { profile } from "../src/data/profile";
import { projects } from "../src/data/projects";
import { skillGroups } from "../src/data/skills";

const prisma = new PrismaClient();

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/\+/g, "plus")
    .replace(/#/g, "sharp")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const ABOUT_BIO_MARKDOWN = [
  "I'm Zaki, a Data Analyst and Web Developer who enjoys turning raw data and ideas into clear, practical solutions.",
  "My work sits at the intersection of data analytics, machine learning, and web development — from preprocessing datasets, running exploratory analysis, and building interactive dashboards to developing responsive web applications.",
  "I enjoy working across the full flow of a problem: exploring data with Python and SQL, visualizing insights in Tableau, training computer vision and NLP models, and building clean interfaces on the web.",
  "For me, good work isn't just about writing code or training models. It's about making insights and tools genuinely useful.",
].join("\n\n");

const SKILL_CATEGORY_ICONS: Record<string, string> = {
  "Frontend & UI": "Code2",
  "Backend & Databases": "Database",
  "Data Science & AI": "BrainCircuit",
};

async function seedProfileAndPortraits() {
  const profileData = {
    wordmark: profile.wordmark,
    fullName: profile.fullName,
    greetingLabel: profile.greetingLabel,
    tagline: profile.tagline,
    supportingTagline: profile.supportingTagline,
    heroDescription: profile.heroDescription,
    identityLabel: "Data Analyst & Web Developer",
    aboutBio: ABOUT_BIO_MARKDOWN,
    fieldNoteLabel: "Field Note",
    fieldNoteText:
      "Casual, practical, and endlessly curious about software, data, and product craft.",
    location: profile.location,
    timezone: profile.timezone,
    status: profile.status,
    email: profile.email,
    cvPath: profile.cvUrl,
  };

  const existingProfile = await prisma.profile.findFirst({
    orderBy: { createdAt: "asc" },
  });

  const savedProfile = existingProfile
    ? await prisma.profile.update({
        where: { id: existingProfile.id },
        data: profileData,
      })
    : await prisma.profile.create({ data: profileData });

  for (const [index, portrait] of profile.portraits.entries()) {
    const existingPortrait = await prisma.profilePortrait.findFirst({
      where: {
        profileId: savedProfile.id,
        storagePath: portrait.src,
      },
    });

    const portraitData = {
      profileId: savedProfile.id,
      storagePath: portrait.src,
      alt: portrait.alt,
      caption: portrait.caption,
      sortOrder: index + 1,
    };

    if (existingPortrait) {
      await prisma.profilePortrait.update({
        where: { id: existingPortrait.id },
        data: portraitData,
      });
    } else {
      await prisma.profilePortrait.create({ data: portraitData });
    }
  }
}

async function seedProjectsTechnologiesAndImages() {
  const uniqueTechNames = Array.from(
    new Set(projects.flatMap((project) => project.tech))
  );

  const techMap = new Map<string, string>();
  for (const techName of uniqueTechNames) {
    const slug = slugify(techName);
    const savedTech = await prisma.technology.upsert({
      where: { slug },
      update: { name: techName },
      create: {
        name: techName,
        slug,
      },
    });
    techMap.set(techName, savedTech.id);
  }

  for (const [index, project] of projects.entries()) {
    const sectionType = project.featured
      ? ProjectSection.SELECTED_WORK
      : ProjectSection.PLAYGROUND;

    const overviewMarkdown = project.overview.join("\n\n");
    const highlightsValue = project.highlights
      ? (project.highlights as Prisma.InputJsonValue)
      : Prisma.DbNull;

    const existingProject = await prisma.project.findUnique({
      where: { slug: project.slug },
      select: { id: true, publishedAt: true },
    });

    const savedProject = await prisma.project.upsert({
      where: { slug: project.slug },
      update: {
        number: project.number,
        title: project.title,
        category: project.category,
        summary: project.summary,
        overview: overviewMarkdown,
        sectionType,
        layoutSize: project.layoutSize ?? null,
        role: project.role ?? null,
        year: project.year ?? null,
        githubUrl: project.github ?? null,
        demoUrl: project.demo ?? null,
        highlights: highlightsValue,
        status: ContentStatus.PUBLISHED,
        featured: project.featured,
        sortOrder: index + 1,
        publishedAt: existingProject?.publishedAt ?? new Date(),
      },
      create: {
        slug: project.slug,
        number: project.number,
        title: project.title,
        category: project.category,
        summary: project.summary,
        overview: overviewMarkdown,
        sectionType,
        layoutSize: project.layoutSize ?? null,
        role: project.role ?? null,
        year: project.year ?? null,
        githubUrl: project.github ?? null,
        demoUrl: project.demo ?? null,
        highlights: highlightsValue,
        status: ContentStatus.PUBLISHED,
        featured: project.featured,
        sortOrder: index + 1,
        publishedAt: new Date(),
      },
    });

    const existingImage = await prisma.projectImage.findFirst({
      where: {
        projectId: savedProject.id,
        storagePath: project.image,
      },
    });

    const imageData = {
      projectId: savedProject.id,
      storagePath: project.image,
      alt: project.imageAlt,
      caption: `Application Preview — ${project.title}`,
      isCover: true,
      sortOrder: 1,
    };

    if (existingImage) {
      await prisma.projectImage.update({
        where: { id: existingImage.id },
        data: imageData,
      });
    } else {
      await prisma.projectImage.create({ data: imageData });
    }

    for (const [techIndex, techName] of project.tech.entries()) {
      const technologyId = techMap.get(techName);
      if (!technologyId) continue;

      await prisma.projectTechnology.upsert({
        where: {
          projectId_technologyId: {
            projectId: savedProject.id,
            technologyId,
          },
        },
        update: {
          sortOrder: techIndex + 1,
        },
        create: {
          projectId: savedProject.id,
          technologyId,
          sortOrder: techIndex + 1,
        },
      });
    }
  }
}

async function seedSkills() {
  for (const [catIndex, group] of skillGroups.entries()) {
    const savedCategory = await prisma.skillCategory.upsert({
      where: { name: group.category },
      update: {
        iconName: SKILL_CATEGORY_ICONS[group.category] ?? null,
        sortOrder: catIndex + 1,
      },
      create: {
        name: group.category,
        iconName: SKILL_CATEGORY_ICONS[group.category] ?? null,
        sortOrder: catIndex + 1,
      },
    });

    for (const [skillIndex, skillName] of group.items.entries()) {
      await prisma.skill.upsert({
        where: {
          categoryId_name: {
            categoryId: savedCategory.id,
            name: skillName,
          },
        },
        update: {
          sortOrder: skillIndex + 1,
          status: ContentStatus.PUBLISHED,
        },
        create: {
          categoryId: savedCategory.id,
          name: skillName,
          sortOrder: skillIndex + 1,
          status: ContentStatus.PUBLISHED,
        },
      });
    }
  }
}

async function seedExperiences() {
  for (const [index, exp] of experiences.entries()) {
    const existing = await prisma.experience.findFirst({
      where: {
        company: exp.company,
        role: exp.role,
        period: exp.period,
      },
    });

    const data = {
      role: exp.role,
      company: exp.company,
      period: exp.period,
      responsibilities: exp.responsibilities as Prisma.InputJsonValue,
      isCurrent: exp.active,
      isPublished: true,
      sortOrder: index + 1,
    };

    if (existing) {
      await prisma.experience.update({
        where: { id: existing.id },
        data,
      });
    } else {
      await prisma.experience.create({ data });
    }
  }
}

async function seedEducation() {
  for (const [index, edu] of profile.education.entries()) {
    const existing = await prisma.education.findFirst({
      where: {
        institution: edu.institution,
        degree: edu.degree,
      },
    });

    const data = {
      degree: edu.degree,
      institution: edu.institution,
      period: edu.period,
      note: edu.note,
      sortOrder: index + 1,
      isPublished: true,
    };

    if (existing) {
      await prisma.education.update({
        where: { id: existing.id },
        data,
      });
    } else {
      await prisma.education.create({ data });
    }
  }
}

async function seedCertificates() {
  for (const [index, cert] of certificates.entries()) {
    const existing = await prisma.certificate.findFirst({
      where: {
        title: cert.title,
        issuer: cert.issuer,
        year: cert.year,
      },
    });

    const data = {
      title: cert.title,
      issuer: cert.issuer,
      year: cert.year,
      credentialUrl: cert.link,
      sortOrder: index + 1,
      isPublished: true,
    };

    if (existing) {
      await prisma.certificate.update({
        where: { id: existing.id },
        data,
      });
    } else {
      await prisma.certificate.create({ data });
    }
  }
}

async function seedSocialLinks() {
  const links = [
    {
      platform: "github",
      label: "GitHub",
      url: profile.github,
      iconName: "GitHubIcon",
      showInHero: true,
      showInContact: true,
      showInFooter: true,
      sortOrder: 1,
      isActive: true,
    },
    {
      platform: "linkedin",
      label: "LinkedIn",
      url: profile.linkedin,
      iconName: "LinkedInIcon",
      showInHero: true,
      showInContact: true,
      showInFooter: true,
      sortOrder: 2,
      isActive: true,
    },
    {
      platform: "email",
      label: "Email",
      url: `mailto:${profile.email}`,
      iconName: "Mail",
      showInHero: false,
      showInContact: true,
      showInFooter: true,
      sortOrder: 3,
      isActive: true,
    },
    {
      platform: "cv",
      label: "Download CV",
      url: profile.cvUrl,
      iconName: "FileText",
      showInHero: true,
      showInContact: false,
      showInFooter: false,
      sortOrder: 4,
      isActive: true,
    },
  ];

  for (const link of links) {
    const existing = await prisma.socialLink.findFirst({
      where: { platform: link.platform },
    });

    if (existing) {
      await prisma.socialLink.update({
        where: { id: existing.id },
        data: link,
      });
    } else {
      await prisma.socialLink.create({ data: link });
    }
  }
}

async function seedSiteSettings() {
  const settings: Array<{ key: string; value: string }> = [
    {
      key: "seo.titleDefault",
      value: `${profile.fullName} — Data Analyst & Web Developer`,
    },
    {
      key: "seo.titleTemplate",
      value: `%s | ${profile.wordmark}`,
    },
    {
      key: "seo.description",
      value: profile.heroDescription,
    },
    {
      key: "seo.keywords",
      value:
        "Zaki Ahmad Basyary, Data Analyst, Web Developer, Full-Stack Developer, Portfolio, Next.js, Python, Machine Learning",
    },
    {
      key: "seo.favicon",
      value: "/favicon.svg",
    },
    {
      key: "footer.primaryText",
      value: "DESIGNED & BUILT BY ZAKI",
    },
    {
      key: "footer.secondaryText",
      value: "© 2026 — MADE WITH CURIOSITY.",
    },
    {
      key: "section.works.indexLabel",
      value: "01 / Selected Works",
    },
    {
      key: "section.works.title",
      value: "Selected Works.",
    },
    {
      key: "section.works.description",
      value: "A collection of things I've built, explored, and learned along the way.",
    },
    {
      key: "section.about.indexLabel",
      value: "02 / About",
    },
    {
      key: "section.about.title",
      value: "A little about me.",
    },
    {
      key: "section.expertise.indexLabel",
      value: "03 / Expertise",
    },
    {
      key: "section.expertise.title",
      value: "What I work with.",
    },
    {
      key: "section.expertise.description",
      value:
        "Technologies, languages, and analytical tools I use to take products from idea to working system.",
    },
    {
      key: "section.experience.indexLabel",
      value: "04 / Experience",
    },
    {
      key: "section.experience.title",
      value: "Where I've been.",
    },
    {
      key: "section.experience.description",
      value:
        "Roles and teams where I built internal systems, led analytics, and taught computer engineering fundamentals.",
    },
    {
      key: "section.credentials.title",
      value: "Verified training & achievements.",
    },
    {
      key: "section.playground.indexLabel",
      value: "05 / Playground",
    },
    {
      key: "section.playground.title",
      value: "Beyond the usual.",
    },
    {
      key: "section.playground.description",
      value:
        "Smaller builds, university experiments, NLP explorations, and community tools created out of curiosity.",
    },
    {
      key: "section.contact.indexLabel",
      value: "06 / Contact",
    },
    {
      key: "section.contact.title",
      value: "Have something in mind?",
    },
    {
      key: "section.contact.description",
      value:
        "Got an interesting idea, a project, or just want to talk about technology? My inbox is always open.",
    },
    {
      key: "section.contact.ctaLabel",
      value: "Let's Talk",
    },
  ];

  for (const setting of settings) {
    await prisma.siteSetting.upsert({
      where: { key: setting.key },
      update: { value: setting.value },
      create: setting,
    });
  }
}

async function main() {
  await seedProfileAndPortraits();
  await seedProjectsTechnologiesAndImages();
  await seedSkills();
  await seedExperiences();
  await seedEducation();
  await seedCertificates();
  await seedSocialLinks();
  await seedSiteSettings();

  const counts = {
    profile: await prisma.profile.count(),
    profilePortrait: await prisma.profilePortrait.count(),
    project: await prisma.project.count(),
    selectedWork: await prisma.project.count({
      where: { sectionType: ProjectSection.SELECTED_WORK },
    }),
    playground: await prisma.project.count({
      where: { sectionType: ProjectSection.PLAYGROUND },
    }),
    projectImage: await prisma.projectImage.count(),
    technology: await prisma.technology.count(),
    projectTechnology: await prisma.projectTechnology.count(),
    skillCategory: await prisma.skillCategory.count(),
    skill: await prisma.skill.count(),
    experience: await prisma.experience.count(),
    education: await prisma.education.count(),
    certificate: await prisma.certificate.count(),
    socialLink: await prisma.socialLink.count(),
    siteSetting: await prisma.siteSetting.count(),
    adminUser: await prisma.adminUser.count(),
    message: await prisma.message.count(),
  };

  console.log("Seed completed successfully:");
  console.log(JSON.stringify(counts, null, 2));
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
