import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

/**
 * Collections de contenu (Astro Content Layer).
 * Structure pensée pour brancher un CMS headless léger (Decap/Sanity) plus tard :
 * un fichier = un contenu, frontmatter typé et stable.
 */

const blog = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/blog" }),
  schema: ({ image }) =>
    z.object({
      lang: z.enum(["fr", "en"]).default("fr"),
      title: z.string().max(70), // sert aussi de base au <title>
      // H1 sous forme de question (GEO) — peut différer du title
      h1: z.string().optional(),
      description: z.string().max(160), // meta description
      // Réponse directe et autonome (2-3 phrases) pour l'extraction par les LLM
      summary: z.string(),
      publishDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      author: z.string().default("equipe-glow-rock"), // clé -> src/data/authors.ts
      tags: z.array(z.string()).default([]),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      // Type de gabarit GEO : standard | top-list | comparatif
      template: z.enum(["standard", "top-list", "comparatif"]).default("standard"),
      draft: z.boolean().default(false),
    }),
});

const casestudies = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/casestudies" }),
  schema: ({ image }) =>
    z.object({
      lang: z.enum(["fr", "en"]).default("fr"),
      title: z.string().max(70),
      description: z.string().max(160),
      client: z.string(), // [À REMPLACER] par un vrai client (avec accord)
      sector: z.string(),
      service: z.string(), // slug d'un service
      // Format problème → action → résultat
      problem: z.string(),
      action: z.string(),
      // Résultats : placeholders tant que non vérifiables (anti-fabrication)
      results: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
      publishDate: z.coerce.date(),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      featured: z.boolean().default(false),
      draft: z.boolean().default(false),
    }),
});

export const collections = { blog, casestudies };
