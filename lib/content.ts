import { validateContent } from '@/lib/schema';
import * as z from 'zod';
import {
  siteConfigSchema,
  projectsSchema,
  experiencesSchema,
  clientsSchema,
  testimonialsSchema,
  servicesSchema,
  articlesSchema,
  type SiteConfig,
  type Project,
  type Experience,
  type Client,
  type Testimonial,
  type Service,
  type ArticleFrontmatter,
} from '@/lib/schema';

// Content cache
let contentCache: {
  site: SiteConfig | null;
  projects: Project[];
  experience: Experience[];
  clients: Client[];
  testimonials: Testimonial[];
  services: Service[];
  articles: ArticleFrontmatter[];
} = {
  site: null,
  projects: [],
  experience: [],
  clients: [],
  testimonials: [],
  services: [],
  articles: [],
};

// Load JSON content with validation
async function loadJSON<T>(path: string, schema: z.ZodSchema<T>): Promise<T> {
  try {
    const response = await fetch(path, { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`Failed to load ${path}: ${response.statusText}`);
    }
    const data = await response.json();
    return validateContent(schema, data);
  } catch (error) {
    console.error(`Error loading content from ${path}:`, error);
    throw error;
  }
}

/**
 * Load all content with validation
 * Call this at build time or in server components
 */
export async function loadAllContent() {
  // Load all content and cast to manual types (validation applies defaults at runtime)
  const site = await loadJSON('/content/site.json', siteConfigSchema) as SiteConfig;
  const projects = await loadJSON('/content/projects.json', projectsSchema) as Project[];
  const experience = await loadJSON('/content/experience.json', experiencesSchema) as Experience[];
  const clients = await loadJSON('/content/clients.json', clientsSchema) as Client[];
  const testimonials = await loadJSON('/content/testimonials.json', testimonialsSchema) as Testimonial[];
  const services = await loadJSON('/content/services.json', servicesSchema) as Service[];
  const articles = await loadJSON('/content/articles.json', articlesSchema) as ArticleFrontmatter[];

  contentCache = {
    site,
    projects,
    experience,
    clients,
    testimonials,
    services,
    articles,
  };

  return contentCache;
}

/**
 * Get cached content (for client-side usage)
 */
export function getContent() {
  return contentCache;
}

/**
 * Get site config
 */
export function getSiteConfig(): SiteConfig | null {
  return contentCache.site;
}

/**
 * Get all projects
 */
export function getProjects(): Project[] {
  return contentCache.projects;
}

/**
 * Get featured projects
 */
export function getFeaturedProjects(): Project[] {
  return contentCache.projects.filter(p => p.featured).sort((a, b) => a.order - b.order);
}

/**
 * Get project by slug
 */
export function getProjectBySlug(slug: string): Project | undefined {
  return contentCache.projects.find(p => p.slug === slug);
}

/**
 * Get all experience
 */
export function getExperience(): Experience[] {
  return contentCache.experience.sort((a, b) => a.order - b.order);
}

/**
 * Get all clients
 */
export function getClients(): Client[] {
  return contentCache.clients.sort((a, b) => a.order - b.order);
}

/**
 * Get all testimonials
 */
export function getTestimonials(): Testimonial[] {
  return contentCache.testimonials.sort((a, b) => a.order - b.order);
}

/**
 * Get all services
 */
export function getServices(): Service[] {
  return contentCache.services.sort((a, b) => a.order - b.order);
}

/**
 * Get service by slug
 */
export function getServiceBySlug(slug: string): Service | undefined {
  return contentCache.services.find(s => s.slug === slug);
}

/**
 * Get all articles
 */
export function getArticles(): ArticleFrontmatter[] {
  return contentCache.articles
    .filter(a => !a.draft)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

/**
 * Get article by slug
 */
export function getArticleBySlug(slug: string): ArticleFrontmatter | undefined {
  return contentCache.articles.find(a => a.slug === slug);
}

/**
 * Get skills (derived from projects and experience)
 */
export function getSkills(): string[] {
  const skillsSet = new Set<string>();

  // From projects
  contentCache.projects.forEach(p => {
    p.technologies?.forEach(t => skillsSet.add(t));
  });

  // From experience
  contentCache.experience.forEach(e => {
    e.technologies?.forEach(t => skillsSet.add(t));
  });

  return Array.from(skillsSet).sort();
}

// Server-side content loading (for build-time validation)
export async function loadContentServer() {
  // These imports will be evaluated at build time
  // In production, you'd use fs.readFileSync or similar
  const site = validateContent(siteConfigSchema, await import('@/content/site.json').then(m => m.default)) as SiteConfig;
  const projects = validateContent(projectsSchema, await import('@/content/projects.json').then(m => m.default)) as Project[];
  const experience = validateContent(experiencesSchema, await import('@/content/experience.json').then(m => m.default)) as Experience[];
  const clients = validateContent(clientsSchema, await import('@/content/clients.json').then(m => m.default)) as Client[];
  const testimonials = validateContent(testimonialsSchema, await import('@/content/testimonials.json').then(m => m.default)) as Testimonial[];
  const services = validateContent(servicesSchema, await import('@/content/services.json').then(m => m.default)) as Service[];
  const articles = validateContent(articlesSchema, await import('@/content/articles.json').then(m => m.default)) as ArticleFrontmatter[];

  return { site, projects, experience, clients, testimonials, services, articles };
}