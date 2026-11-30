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
import fs from 'fs';
import path from 'path';
import { __setContentCache } from '@/lib/content';

// Use process.cwd() to get project root - works in both dev and production
const CONTENT_DIR = path.join(process.cwd(), 'content');

console.log('[content-server] process.cwd():', process.cwd());
console.log('[content-server] CONTENT_DIR:', CONTENT_DIR);
console.log('[content-server] fs.existsSync(CONTENT_DIR):', fs.existsSync(CONTENT_DIR));

/**
 * Load JSON content from filesystem with validation
 */
async function loadJSONFromFile<T>(filename: string, schema: z.ZodSchema<T>): Promise<T> {
  try {
    const filePath = path.join(CONTENT_DIR, filename);
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const data = JSON.parse(fileContent);
    return validateContent(schema, data);
  } catch (error) {
    console.error(`Error loading content from ${filename}:`, error);
    throw error;
  }
}

/**
 * Load all content with validation
 * Call this at build time or in server components
 * Uses fs.readFileSync for reliable server-side loading
 */
export async function loadAllContent() {
  // Load all content and cast to manual types (validation applies defaults at runtime)
  const site = await loadJSONFromFile('site.json', siteConfigSchema) as SiteConfig;
  const projects = await loadJSONFromFile('projects.json', projectsSchema) as Project[];
  const experience = await loadJSONFromFile('experience.json', experiencesSchema) as Experience[];
  const clients = await loadJSONFromFile('clients.json', clientsSchema) as Client[];
  const testimonials = await loadJSONFromFile('testimonials.json', testimonialsSchema) as Testimonial[];
  const services = await loadJSONFromFile('services.json', servicesSchema) as Service[];
  const articles = await loadJSONFromFile('articles.json', articlesSchema) as ArticleFrontmatter[];

  const cache = {
    site,
    projects,
    experience,
    clients,
    testimonials,
    services,
    articles,
  };

  // Populate the shared cache
  __setContentCache(cache);

  return cache;
}