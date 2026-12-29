import { type CollectionEntry, getCollection } from 'astro:content';

export type Post = CollectionEntry<'blog'>;

/** Published posts, newest first. Drafts are included only in `npm run dev`. */
export async function getPosts(): Promise<Post[]> {
	const posts = await getCollection('blog', ({ data }) =>
		!data.archived && (import.meta.env.DEV || !data.draft)
	);
	return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

/** All non-archived posts (published + drafts), newest first, for authenticated admin previews. */
export async function getAllPosts(): Promise<Post[]> {
	const posts = await getCollection('blog', ({ data }) => !data.archived);
	return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

/** Posts of one series, in part order. */
export function seriesPosts(posts: Post[], series: string): Post[] {
	return posts
		.filter((p) => p.data.series === series)
		.sort((a, b) => (a.data.seriesPart ?? 0) - (b.data.seriesPart ?? 0));
}

export function readingMinutes(body: string | undefined): number {
	const words = (body ?? '').split(/\s+/).filter(Boolean).length;
	return Math.max(1, Math.round(words / 220));
}

export function formatDate(date: Date, style: 'short' | 'long' = 'short'): string {
	return date.toLocaleDateString('en-US', {
		year: 'numeric',
		month: style === 'short' ? 'short' : 'long',
		day: 'numeric',
	});
}
