import { z } from 'zod';

const nonEmptyString = z.string().trim().min(1);
const publicPath = z.string().regex(/^\/(?!\/)/, 'Expected a root-relative public path');

export const blogCategoriesSchema = z.object({
  tech: z.array(nonEmptyString).min(1),
  life: z.array(nonEmptyString).min(1),
});

export type BlogCategories = z.infer<typeof blogCategoriesSchema>;

export function createBlogSchema(categories: BlogCategories) {
  return z
    .object({
      title: nonEmptyString,
      description: nonEmptyString,
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      kind: z.enum(['tech', 'life']),
      category: nonEmptyString,
      tags: z.array(nonEmptyString).default([]),
      cover: publicPath.optional(),
      coverAlt: z.string().trim().optional(),
      minutesRead: z.number().int().positive().optional(),
      related: z.array(nonEmptyString).default([]),
      guideSlug: nonEmptyString.optional(),
      part: z.number().int().positive().optional(),
      draft: z.boolean().default(false),
      unlisted: z.boolean().default(false),
      editable: z.boolean().default(true),
    })
    .superRefine((entry, context) => {
      if (!categories[entry.kind].includes(entry.category)) {
        context.addIssue({
          code: 'custom',
          path: ['category'],
          message: `Category must be listed in categories.${entry.kind} in src/data/site.yaml`,
        });
      }
      if (entry.cover && !entry.coverAlt) {
        context.addIssue({
          code: 'custom',
          path: ['coverAlt'],
          message: 'coverAlt is required and must be non-empty when cover is set',
        });
      }
    });
}

export const guideSchema = z.object({
  title: nonEmptyString,
  summary: nonEmptyString,
  audience: nonEmptyString,
  level: z.enum(['beginner', 'intermediate', 'advanced']),
  durationLabel: nonEmptyString,
  learningOutcomes: z.array(nonEmptyString).min(1),
  skillsGained: z.array(nonEmptyString).min(1),
  toolsRequired: z.array(nonEmptyString).default([]),
  domains: z.array(z.enum(['tech', 'life'])).min(1),
  stackLogos: z.array(nonEmptyString).default([]),
  access: z.enum(['free', 'gated']).default('free'),
  posts: z.array(nonEmptyString).min(1),
  draft: z.boolean().default(false),
  editable: z.boolean().default(true),
});

export const handbookSchema = z
  .object({
    title: nonEmptyString,
    summary: nonEmptyString,
    version: nonEmptyString,
    updatedDate: z.coerce.date(),
    domains: z.array(z.enum(['tech', 'life'])).min(1).default(['tech']),
    stackLogos: z.array(nonEmptyString).default([]),
    access: z.enum(['free', 'email']),
    pdfPath: publicPath.optional(),
    mdPath: publicPath.optional(),
    kitFormId: nonEmptyString.optional(),
  })
  .superRefine((handbook, context) => {
    if (handbook.access === 'email' && handbook.pdfPath) {
      context.addIssue({
        code: 'custom',
        path: ['pdfPath'],
        message: 'Email-access handbooks must not expose a public PDF path',
      });
    }
  });

export const projectSchema = z
  .object({
    name: nonEmptyString,
    outcomeSummary: nonEmptyString,
    description: nonEmptyString,
    repoUrl: z.url(),
    demoUrl: z.url().optional(),
    domainStage: z.enum(['subdomain', 'custom']).optional(),
    status: z.enum(['UNDER DEV', 'ACTIVE', 'ARCHIVED']),
    stackLogos: z.array(nonEmptyString).default([]),
    cover: publicPath.optional(),
    coverAlt: z.string().trim().optional(),
    metrics: z
      .object({
        stars: z.number().int().nonnegative().optional(),
        forks: z.number().int().nonnegative().optional(),
        snapshotDate: z.coerce.date(),
      })
      .optional(),
    relatedPosts: z.array(nonEmptyString).default([]),
    relatedGuides: z.array(nonEmptyString).default([]),
  })
  .superRefine((project, context) => {
    if (project.cover && !project.coverAlt) {
      context.addIssue({
        code: 'custom',
        path: ['coverAlt'],
        message: 'coverAlt is required and must be non-empty when cover is set',
      });
    }
  });

export const scratchpadSchema = z.object({
  title: nonEmptyString,
  type: z.enum(['script', 'code', 'note', 'idea', 'decision']),
  date: z.coerce.date(),
  language: nonEmptyString.optional(),
  summary: nonEmptyString,
  tags: z.array(nonEmptyString).default([]),
  graduatedTo: z
    .object({
      kind: z.enum(['blog', 'handbook']),
      slug: nonEmptyString,
    })
    .optional(),
});

const linkSchema = z.object({
  label: nonEmptyString,
  href: nonEmptyString,
});

export const siteConfigSchema = z
  .object({
    title: nonEmptyString,
    tagline: nonEmptyString,
    siteUrl: z.url(),
    repoEditBaseUrl: z.url(),
    pagination: z.object({ pageSize: z.number().int().positive() }),
    categories: blogCategoriesSchema,
    nav: z.array(linkSchema),
    footer: z.object({
      copyright: nonEmptyString,
      links: z.array(linkSchema).default([]),
    }),
    forms: z.record(z.string(), z.url().or(z.literal(''))),
    turnstileSiteKey: z.string(),
    seo: z.object({
      title: nonEmptyString,
      description: nonEmptyString,
      image: publicPath.optional(),
    }),
    features: z.record(z.string(), z.boolean()),
  })
  .superRefine(({ categories }, context) => {
    if (categories.tech.some((category) => categories.life.includes(category))) {
      context.addIssue({
        code: 'custom',
        path: ['categories'],
        message: 'A category cannot belong to both taxonomies',
      });
    }
  });

export const profileConfigSchema = z.object({
  name: nonEmptyString,
  handle: nonEmptyString,
  role: nonEmptyString,
  location: nonEmptyString,
  bio: nonEmptyString,
  commitConfessional: nonEmptyString,
  hireMe: z.object({
    heading: nonEmptyString,
    copy: nonEmptyString,
    ctaLabel: nonEmptyString,
  }),
  likes: z.array(nonEmptyString),
  dislikes: z.array(nonEmptyString),
  resumePdf: publicPath,
});

export const experienceConfigSchema = z.object({
  items: z.array(
    z.object({
      company: nonEmptyString,
      logoKey: nonEmptyString,
      title: nonEmptyString,
      start: nonEmptyString,
      end: nonEmptyString,
      stack: z.array(nonEmptyString),
      bullets: z.array(nonEmptyString),
    }),
  ),
});

export const usesConfigSchema = z.object({
  groups: z.array(
    z.object({
      id: nonEmptyString,
      label: nonEmptyString,
      items: z.array(
        z.object({
          name: nonEmptyString,
          description: nonEmptyString.optional(),
          url: z.url().optional(),
        }),
      ),
    }),
  ),
});

export const socialsSupportConfigSchema = z.object({
  socials: z.array(linkSchema),
  support: z.array(linkSchema),
});

export const resumeConfigSchema = z.object({
  basics: z.object({
    name: nonEmptyString,
    label: nonEmptyString,
    email: z.email().optional(),
    url: z.url().optional(),
    summary: nonEmptyString,
    location: nonEmptyString,
  }),
  experience: z.array(
    z.object({
      company: nonEmptyString,
      position: nonEmptyString,
      startDate: nonEmptyString,
      endDate: nonEmptyString.optional(),
      summary: nonEmptyString,
      highlights: z.array(nonEmptyString),
    }),
  ),
  education: z.array(
    z.object({
      institution: nonEmptyString,
      area: nonEmptyString,
      studyType: nonEmptyString,
      startDate: nonEmptyString,
      endDate: nonEmptyString.optional(),
    }),
  ),
  skills: z.array(
    z.object({
      name: nonEmptyString,
      keywords: z.array(nonEmptyString),
    }),
  ),
});

export const tagArtConfigSchema = z.object({
  tags: z.record(z.string(), nonEmptyString),
  domains: z.record(z.string(), nonEmptyString),
  fallback: nonEmptyString,
});

export const techLogosConfigSchema = z.object({
  logos: z.record(z.string(), nonEmptyString),
});

export const readStateSchema = z.record(
  z.string(),
  z.object({
    readAt: z.iso.datetime(),
    seenRevision: z.string().optional(),
  }),
);

export const searchIndexEntrySchema = z.object({
  id: nonEmptyString,
  title: nonEmptyString,
  description: nonEmptyString,
  url: publicPath,
  collection: z.enum(['blog', 'guides', 'handbooks', 'projects', 'scratchpad']),
  tags: z.array(nonEmptyString).default([]),
  kind: z.enum(['tech', 'life']).optional(),
  category: nonEmptyString.optional(),
  headings: z.array(nonEmptyString).default([]),
  excerpt: nonEmptyString.optional(),
  date: z.iso.datetime().optional(),
});

export const searchIndexSchema = z.array(searchIndexEntrySchema);

export type BlogEntry = z.infer<ReturnType<typeof createBlogSchema>>;
export type GuideEntry = z.infer<typeof guideSchema>;
export type HandbookEntry = z.infer<typeof handbookSchema>;
export type ProjectEntry = z.infer<typeof projectSchema>;
export type ScratchpadEntry = z.infer<typeof scratchpadSchema>;
export type SiteConfig = z.infer<typeof siteConfigSchema>;
export type ReadState = z.infer<typeof readStateSchema>;
export type SearchIndexEntry = z.infer<typeof searchIndexEntrySchema>;
