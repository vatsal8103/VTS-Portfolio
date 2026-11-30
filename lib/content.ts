import {
  type SiteConfig,
  type Project,
  type Experience,
  type Client,
  type Testimonial,
  type Service,
  type ArticleFrontmatter,
} from '@/lib/schema';

// Re-export types for external use
export type {
  SiteConfig,
  Project,
  Experience,
  Client,
  Testimonial,
  Service,
  ArticleFrontmatter,
};

// Content cache (populated by loadAllContent from content-server.ts)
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

// Server-side function to populate the cache (called from content-server.ts)
export function __setContentCache(cache: typeof contentCache) {
  contentCache = cache;
}