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
		pubDate: z.coerce.date(),
		updatedDate: z.coerce.date().optional(),
		topic: z.enum(TOPICS),
		// The defensible result every post ends with. Required: the build fails without it.
		result: z.object({
			label: z.string(), // short form for the list, e.g. "41/50 runs passed"
			number: z.string(), // "41 of 50 runs passed"
			sample: z.string(), // "50 synthetic support emails"
			conditions: z.string(), // "same prompt, temperature 0.2"
			limit: z.string(), // "English only, no attachments"
		}),
		series: z.string().optional(),
		seriesPart: z.number().int().positive().optional(),
		linkedinPost: z.url().optional(),
		repo: z.url().optional(),
		// Drafts show on localhost only, never on the live site.
		draft: z.boolean().default(true),
	}),
});

export const collections = { blog };
