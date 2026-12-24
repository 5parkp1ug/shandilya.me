import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import {
  blogSchema,
  guideSchema,
  handbookSchema,
  projectSchema,
  scratchpadSchema,
} from './lib/schemas';

export const collections = {
  blog: defineCollection({
    loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
    schema: blogSchema,
  }),
  guides: defineCollection({
    loader: glob({ base: './src/content/guides', pattern: '**/*.{md,mdx}' }),
    schema: guideSchema,
  }),
  handbooks: defineCollection({
    loader: glob({ base: './src/content/handbooks', pattern: '**/*.{md,mdx}' }),
    schema: handbookSchema,
  }),
  projects: defineCollection({
    loader: glob({ base: './src/content/projects', pattern: '**/*.{md,mdx}' }),
    schema: projectSchema,
  }),
  scratchpad: defineCollection({
    loader: glob({ base: './src/content/scratchpad', pattern: '**/*.{md,mdx}' }),
    schema: scratchpadSchema,
  }),
};
