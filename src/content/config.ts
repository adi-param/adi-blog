import { defineCollection, z } from "astro:content";

const posts = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string(),
    description: z.string(),
    // Site-absolute path (e.g. /media/posts/aws/<slug>/assets/hero.png) after
    // scripts/build-content.mjs copies the hero out of content/.
    image: z.string().optional(),
    // Alt text for the hero; the build fills it from the leading image's alt.
    imageAlt: z.string().optional(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    // Top-level folder under content/posts/ (e.g. "aws", "governance").
    category: z.string().optional(),
  }),
});

export const collections = { posts };
