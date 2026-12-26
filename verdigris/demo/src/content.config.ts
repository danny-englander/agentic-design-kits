import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// The blog's posts: one Markdown or MDX file each in src/content/blog/, named for its URL slug
// (one-family-many-voices.md is /blog/one-family-many-voices/). MDX is for a post that imports components.
const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** YYYY-MM-DD, the day it was published. */
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      /** One or two sentences, for the index and the share preview. */
      summary: z.string(),
      author: z.string().default('Agentic Kits'),
      tags: z.array(z.string()).default([]),
      /** Shown at the top of the index. The newest featured post wins; with none, the newest post. */
      featured: z.boolean().default(false),
      /** An image under the header, with its alt text; a featured post needs one. */
      cover: image().optional(),
      coverAlt: z.string().optional(),
      /** The live rosette under the header in place of a cover: 'wide' crops it to 16:9. */
      rosette: z.enum(['square', 'wide']).optional(),
    }),
});

export const collections = { blog };
