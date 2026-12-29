import type { APIRoute } from 'astro';
import { isAdmin } from '../../../lib/admin-auth';
import { isPublishConfigured } from '../../../lib/github-publish';
import { formatDate, getAllPosts, readingMinutes } from '../../../lib/posts';

export const prerender = false;

export const GET: APIRoute = async ({ cookies }) => {
	const headers = {
		'Content-Type': 'application/json',
		'Cache-Control': 'private, no-store',
		'X-Robots-Tag': 'noindex, nofollow',
	};

	if (!isAdmin(cookies)) {
		return new Response(JSON.stringify({ ok: false, error: 'Unauthorized' }), { status: 401, headers });
	}

	const allPosts = await getAllPosts();
	const drafts = allPosts
		.filter((p) => p.data.draft)
		.map((p) => ({
			slug: p.id,
			title: p.data.title,
			description: p.data.description,
			topic: p.data.topic,
			date: formatDate(p.data.pubDate),
			minutes: readingMinutes(p.body),
			previewHref: `/preview/${p.id}/`,
		}));

	return new Response(
		JSON.stringify({ ok: true, canPublish: isPublishConfigured(), drafts }),
		{ status: 200, headers },
	);
};
