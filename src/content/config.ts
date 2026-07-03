import { defineCollection, z } from "astro:content";

const posts = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string(),
    description: z.string(),
    // Local, site-absolute path (e.g. /post-images/slug.png) after sync
    // downloads the hero from the source repo.
    image: z.string().optional(),
    // Alt text for the hero; sync fills it from the source image's alt.
    imageAlt: z.string().optional(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    source: z.string().url(),
    sourceUrl: z.string().url(),
  }),
});

export const collections = { posts };
