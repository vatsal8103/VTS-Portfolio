import { z } from 'zod';

/* ============================================================
   Site Configuration Schema
   ============================================================ */
export const siteConfigSchema = z.object({
  name: z.string(),
  role: z.string(),
  location: z.string(),
  timezone: z.string(),
  email: z.string().email(),
  shortBio: z.string(),
  longBio: z.string(),
  availability: z.string(),
  socials: z.object({
    linkedin: z.string().url().optional(),
    github: z.string().url().optional(),
    leetcode: z.string().url().optional(),
    twitter: z.string().url().optional(),
    instagram: z.string().url().optional(),
  }),
  // Hero sections for subpages
  aboutHero: z.object({
    title: z.string(),
    subtitle: z.string(),
  }).optional(),
  aboutBio: z.object({
    paragraphs: z.array(z.string()),
  }).optional(),
  contactHero: z.object({
    title: z.string(),
    subtitle: z.string(),
  }).optional(),
});

// Manual types with required fields (output types after validation with defaults)
export interface SiteConfig {
  name: string;
  role: string;
  location: string;
  timezone: string;
  email: string;
  shortBio: string;
  longBio: string;
  availability: string;
  socials: {
    linkedin?: string;
    github?: string;
    leetcode?: string;
    twitter?: string;
    instagram?: string;
  };
  aboutHero?: {
    title: string;
    subtitle: string;
  };
  aboutBio?: {
    paragraphs: string[];
  };
  contactHero?: {
    title: string;
    subtitle: string;
  };
}

/* ============================================================
   Projects Schema
   ============================================================ */
export const projectSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  type: z.string(),
  year: z.string().optional(),
  role: z.string(),
  description: z.string(),
  link: z.string().url().optional(),
  repo: z.string().url().optional(),
  thumbnail: z.string().optional(),
  images: z.array(z.string()).optional(),
  technologies: z.array(z.string()).optional(),
  featured: z.boolean().default(false),
  order: z.number().default(0),
  client: z.string().optional(),
});

export interface Project {
  id: string;
  slug: string;
  title: string;
  type: string;
  year?: string;
  role: string;
  description: string;
  link?: string;
  repo?: string;
  thumbnail?: string;
  images?: string[];
  technologies?: string[];
  featured: boolean;
  order: number;
  client?: string;
}

export const projectsSchema = z.array(projectSchema);

/* ============================================================
   Experience Schema
   ============================================================ */
export const experienceSchema = z.object({
  id: z.string(),
  company: z.string(),
  role: z.string(),
  startDate: z.string(), // ISO date or "YYYY-MM"
  endDate: z.string().optional(), // ISO date or "Present"
  description: z.string().optional(),
  logo: z.string().optional(),
  location: z.string().optional(),
  type: z.enum(['full-time', 'part-time', 'internship', 'contract', 'freelance']).optional(),
  technologies: z.array(z.string()).optional(),
  highlights: z.array(z.string()).optional(),
  order: z.number().default(0),
});

export interface Experience {
  id: string;
  company: string;
  role: string;
  startDate: string;
  endDate?: string;
  description?: string;
  logo?: string;
  location?: string;
  type?: 'full-time' | 'part-time' | 'internship' | 'contract' | 'freelance';
  technologies?: string[];
  highlights?: string[];
  order: number;
}

export const experiencesSchema = z.array(experienceSchema);

/* ============================================================
   Clients Schema
   ============================================================ */
export const clientSchema = z.object({
  id: z.string(),
  name: z.string(),
  logo: z.string().optional(),
  website: z.string().url().optional(),
  description: z.string().optional(),
  project: z.string().optional(),
  order: z.number().default(0),
});

export interface Client {
  id: string;
  name: string;
  logo?: string;
  website?: string;
  description?: string;
  project?: string;
  order: number;
}

export const clientsSchema = z.array(clientSchema);

/* ============================================================
   Testimonials Schema
   ============================================================
*/
export const testimonialSchema = z.object({
  id: z.string(),
  name: z.string(),
  role: z.string(),
  company: z.string().optional(),
  content: z.string(),
  avatar: z.string().optional(),
  order: z.number().default(0),
});

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  company?: string;
  content: string;
  avatar?: string;
  order: number;
}

export const testimonialsSchema = z.array(testimonialSchema);

/* ============================================================
   Articles Schema (for MDX content)
   ============================================================ */
export const articleFrontmatterSchema = z.object({
  title: z.string(),
  slug: z.string(),
  date: z.string(), // ISO date
  excerpt: z.string(),
  coverImage: z.string().optional(),
  tags: z.array(z.string()).default([]),
  readTime: z.string().optional(),
  draft: z.boolean().default(false),
});

export const articlesSchema = z.array(articleFrontmatterSchema);

export interface ArticleFrontmatter {
  title: string;
  slug: string;
  date: string;
  excerpt: string;
  coverImage?: string;
  tags: string[];
  readTime?: string;
  draft: boolean;
}

/* ============================================================
   Services Schema
   ============================================================ */
export const serviceSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  description: z.string(),
  icon: z.string().optional(),
  features: z.array(z.string()).optional(),
  order: z.number().default(0),
  // Extended properties for service detail page
  category: z.string().optional(),
  timeline: z.string().optional(),
  startingPrice: z.string().optional(),
  longDescription: z.string().optional(),
  includes: z.array(z.string()).optional(),
  process: z.array(z.object({
    title: z.string(),
    description: z.string(),
    duration: z.string().optional(),
  })).optional(),
  deliverables: z.array(z.string()).optional(),
  technologies: z.array(z.string()).optional(),
  faq: z.array(z.object({
    question: z.string(),
    answer: z.string(),
  })).optional(),
});

export interface Service {
  id: string;
  slug: string;
  title: string;
  description: string;
  icon?: string;
  features?: string[];
  order: number;
  category?: string;
  timeline?: string;
  startingPrice?: string;
  longDescription?: string;
  includes?: string[];
  process?: {
    title: string;
    description: string;
    duration?: string;
  }[];
  deliverables?: string[];
  technologies?: string[];
  faq?: {
    question: string;
    answer: string;
  }[];
}

export const servicesSchema = z.array(serviceSchema);

/* ============================================================
   Combined Content Schema
   ============================================================ */
export const allContentSchema = z.object({
  site: siteConfigSchema,
  projects: projectsSchema,
  experience: experiencesSchema,
  clients: clientsSchema,
  testimonials: testimonialsSchema,
  services: servicesSchema,
});

export interface AllContent {
  site: SiteConfig;
  projects: Project[];
  experience: Experience[];
  clients: Client[];
  testimonials: Testimonial[];
  services: Service[];
}

/* ============================================================
   Validation Functions
   ============================================================ */
export function validateContent<T>(schema: z.ZodSchema<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    const errors = result.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join('\n');
    throw new Error(`Content validation failed:\n${errors}`);
  }
  return result.data;
}