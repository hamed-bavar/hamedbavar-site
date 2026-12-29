import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { TOPICS } from './consts';

const blog = defineCollection({
	// One folder per post: src/content/blog/<slug>/index.mdx, images next to it.
	loader: glob({ base: './src/content/blog', pattern: '**/index.{md,mdx}' }),
	schema: ({ image }) => z.object({
		socialImage: image().optional(),
		title: z.string(),
		description: z.string(),
		showSubtitle: z.boolean().default(true),
		pubDate: z.coerce.date(),
		updatedDate: z.coerce.date().optional(),
		topic: z.enum(TOPICS),
		result: z.object({
			label: z.string(),
			number: z.string(),
			sample: z.string(),
			conditions: z.string(),
			limit: z.string(),
		}).optional(),
		series: z.string().optional(),
		seriesPart: z.number().int().positive().optional(),
		linkedinPost: z.url().optional(),
		repo: z.url().optional(),
		// Drafts show on localhost only, never on the live site.
		draft: z.boolean().default(true),
		archived: z.boolean().default(false),
	}),
});

export const collections = { blog };
