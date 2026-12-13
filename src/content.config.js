import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const posts = defineCollection({
	loader: glob({ pattern: "*.md", base: "./src/data/blog-posts" }),
	schema: z.object({
		title: z.string(),
		slug: z.string(),
		publishDate: z.union([z.string(), z.date()]),
		description: z.string(),
		thumbnail: z.string().optional(),
		backgroundColor: z.string().optional(),
		backgroundImage: z.string().optional(),
		backgroundPosition: z.string().optional(),
		backgroundSize: z.string().optional(),
		pinned: z.boolean().default(false),
	}),
});

export const collections = { posts };