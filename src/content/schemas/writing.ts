import { z } from 'zod'

export const postFrontmatterSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1).max(300),
  /** "YYYY-MM-DD" */
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  updatedAt: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  tags: z.array(z.string().min(1)).default([]),
  /** Connect articles to the project case studies they discuss. */
  relatedProjects: z.array(z.string().min(1)).default([]),
  /**
   * Visible FAQ rendered under the article and emitted as FAQPage JSON-LD.
   * Single source of truth so markup always matches what readers see.
   */
  faq: z
    .array(z.object({ q: z.string().min(1), a: z.string().min(1) }))
    .default([]),
  /** Drafts are excluded from lists, feeds, and search */
  draft: z.boolean().default(false),
})

export type PostFrontmatter = z.infer<typeof postFrontmatterSchema>
