import type { APIRoute } from 'astro';
import { clearAdminSession, isSameOrigin } from '../../../lib/admin-auth';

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
	clearAdminSession(cookies);
	return new Response(JSON.stringify({ ok: true }), { status: 200, headers });
};
