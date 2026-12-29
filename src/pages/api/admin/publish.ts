import type { APIRoute } from 'astro';
import { isAdmin, isSameOrigin } from '../../../lib/admin-auth';
import { setPostPublishedState } from '../../../lib/github-publish';

export const prerender = false;

export const POST: APIRoute = async ({ request, cookies }) => {
	const headers = {
		'Content-Type': 'application/json',
		'Cache-Control': 'private, no-store',
		'X-Robots-Tag': 'noindex, nofollow',
	};

	if (!isSameOrigin(request)) {
		return new Response(JSON.stringify({ ok: false, error: 'Cross-origin request blocked.' }), { status: 403, headers });
	}
	if (!isAdmin(cookies)) {
		return new Response(JSON.stringify({ ok: false, error: 'Unauthorized.' }), { status: 401, headers });
	}

	let slug = '';
	let publish = true;
	try {
		const body = (await request.json()) as { slug?: string; publish?: boolean };
		slug = typeof body.slug === 'string' ? body.slug.trim() : '';
		publish = body.publish !== false;
	} catch {
		return new Response(JSON.stringify({ ok: false, error: 'Invalid JSON body.' }), { status: 400, headers });
	}

	const result = await setPostPublishedState(slug, publish);
	const status = result.ok ? 200 : (result.status ?? 500);
	return new Response(JSON.stringify(result), { status, headers });
};
