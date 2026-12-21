import { z } from "zod";
import {
  CONTENT_STATUS,
  MESSAGE_STATUS,
  PROJECT_SECTION,
} from "@/lib/types/cms";

export const contentStatusSchema = z.nativeEnum(CONTENT_STATUS);
export const projectSectionSchema = z.nativeEnum(PROJECT_SECTION);

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/\+/g, "plus")
    .replace(/#/g, "sharp")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function parseBulletLines(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-*•]\s*/, "").trim())
    .filter(Boolean);
}

const optionalUrlOrPath = z
  .string()
  .trim()
  .optional()
  .transform((val) => (val ? val : undefined))
  .refine(
    (val) =>
      !val ||
      val.startsWith("/") ||
      val.startsWith("http://") ||
      val.startsWith("https://") ||
      val.startsWith("profile/") ||
      val.startsWith("projects/") ||
      val.startsWith("playground/") ||
      val.startsWith("documents/") ||
      val.startsWith("site/"),
    "Must be a valid http(s) URL, relative / path, or Supabase storage path."
  );

const optionalHttpUrl = z
  .string()
  .trim()
  .optional()
  .transform((val) => (val ? val : undefined))
  .refine(
    (val) => !val || val.startsWith("http://") || val.startsWith("https://"),
    "URL must start with http:// or https://"
  );

export const profileSchema = z.object({
  wordmark: z.string().trim().min(2, "Wordmark is required").max(40),
  fullName: z.string().trim().min(2, "Full name is required").max(100),
  greetingLabel: z.string().trim().min(2, "Greeting label is required").max(120),
  tagline: z.string().trim().min(2, "Tagline is required").max(160),
  supportingTagline: z.string().trim().min(2, "Supporting tagline is required").max(240),
  heroDescription: z.string().trim().min(10, "Hero description is required").max(600),
  identityLabel: z.string().trim().min(2, "Identity label is required").max(100),
  aboutBio: z.string().trim().min(20, "About bio is required"),
  fieldNoteLabel: z.string().trim().min(2, "Field note label is required").max(60),
  fieldNoteText: z.string().trim().min(5, "Field note text is required").max(400),
  location: z.string().trim().min(2, "Location is required").max(100),
  timezone: z.string().trim().min(2, "Timezone is required").max(40),
  status: z.string().trim().min(2, "Status is required").max(100),
  email: z.email("Valid email address is required"),
  cvPath: optionalUrlOrPath,
});

export const profilePortraitSchema = z.object({
  storagePath: z.string().trim().min(1, "Storage path is required"),
  alt: z.string().trim().min(2, "Alt text is required").max(200),
  caption: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val ? val : undefined)),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const technologySchema = z.object({
  name: z.string().trim().min(1, "Technology name is required").max(60),
  slug: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val ? slugify(val) : "")),
  category: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val ? val : undefined)),
});

export const projectSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required")
    .max(120)
    .transform(slugify)
    .refine((val) => val.length >= 2, "Slug must contain valid alphanumeric characters"),
  number: z.string().trim().min(1, "Number label is required (e.g. 01)").max(10),
  title: z.string().trim().min(2, "Title is required").max(140),
  category: z.string().trim().min(2, "Category is required").max(80),
  summary: z.string().trim().min(10, "Summary is required").max(400),
  overview: z.string().trim().min(10, "Overview (Markdown) is required"),
  sectionType: projectSectionSchema,
  layoutSize: z
    .enum(["wide", "tall", "standard", ""])
    .optional()
    .transform((val) => (val ? val : undefined)),
  role: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val ? val : undefined)),
  year: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val ? val : undefined)),
  githubUrl: optionalHttpUrl,
  demoUrl: optionalHttpUrl,
  highlightsText: z.string().optional().default(""),
  challenges: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val ? val : undefined)),
  solutions: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val ? val : undefined)),
  outcomes: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val ? val : undefined)),
  status: contentStatusSchema,
  featured: z.boolean().default(false),
  sortOrder: z.coerce.number().int().min(0).default(0),
  technologyIds: z.array(z.string().uuid()).default([]),
});

export const projectImageSchema = z.object({
  projectId: z.string().uuid("Valid project ID is required"),
  storagePath: z.string().trim().min(1, "Image path is required"),
  alt: z.string().trim().min(2, "Alt text is required").max(200),
  caption: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val ? val : undefined)),
  isCover: z.boolean().default(false),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const skillCategorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required").max(80),
  iconName: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val ? val : undefined)),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const skillSchema = z.object({
  categoryId: z.string().uuid("Select a valid category"),
  name: z.string().trim().min(1, "Skill name is required").max(80),
  sortOrder: z.coerce.number().int().min(0).default(0),
  status: contentStatusSchema.default(CONTENT_STATUS.PUBLISHED),
});

export const experienceSchema = z.object({
  role: z.string().trim().min(2, "Role is required").max(120),
  company: z.string().trim().min(2, "Company is required").max(120),
  period: z.string().trim().min(2, "Period is required").max(80),
  responsibilitiesText: z.string().trim().min(5, "At least one responsibility is required"),
  location: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val ? val : undefined)),
  employmentType: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val ? val : undefined)),
  startDate: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val ? new Date(val) : undefined)),
  endDate: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val ? new Date(val) : undefined)),
  isCurrent: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const educationSchema = z.object({
  degree: z.string().trim().min(2, "Degree is required").max(140),
  institution: z.string().trim().min(2, "Institution is required").max(140),
  period: z.string().trim().min(2, "Period is required").max(80),
  note: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val ? val : undefined)),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isPublished: z.boolean().default(true),
});

export const certificateSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(180),
  issuer: z.string().trim().min(2, "Issuer is required").max(120),
  year: z.string().trim().min(4, "Year is required").max(20),
  credentialUrl: z
    .string()
    .trim()
    .refine(
      (val) => val.startsWith("http://") || val.startsWith("https://"),
      "Credential URL must start with http:// or https://"
    ),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isPublished: z.boolean().default(true),
});

export const socialLinkSchema = z.object({
  platform: z.string().trim().min(2, "Platform key is required").max(40),
  label: z.string().trim().min(1, "Label is required").max(60),
  url: z
    .string()
    .trim()
    .min(3, "URL is required")
    .refine(
      (val) =>
        val.startsWith("http://") ||
        val.startsWith("https://") ||
        val.startsWith("mailto:"),
      "URL must start with http://, https://, or mailto:"
    ),
  iconName: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val ? val : undefined)),
  showInHero: z.boolean().default(false),
  showInContact: z.boolean().default(false),
  showInFooter: z.boolean().default(false),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const siteSettingSchema = z.object({
  key: z
    .string()
    .trim()
    .min(2, "Key is required")
    .max(120)
    .regex(/^[a-zA-Z0-9._-]+$/, "Key may only contain letters, numbers, dots, dashes, and underscores"),
  value: z.string().trim().min(1, "Value is required"),
});

export const messageStatusSchema = z.object({
  status: z.nativeEnum(MESSAGE_STATUS),
});

export const publicContactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100),
  email: z.email("Please enter a valid email address."),
  subject: z
    .string()
    .trim()
    .max(160, "Subject is too long.")
    .optional()
    .transform((val) => (val ? val : undefined)),
  body: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters.")
    .max(4000, "Message is too long."),
  website: z.string().optional().default(""), // honeypot field
});
