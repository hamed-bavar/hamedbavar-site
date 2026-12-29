import type { APIRoute } from 'astro';
import { isAdminConfigured, isSameOrigin, setAdminSession, verifyPassword } from '../../../lib/admin-auth';

export const prerender = false;

export const POST: APIRoute = async ({ request, cookies, url }) => {
	const headers = {
		'Content-Type': 'application/json',
		'Cache-Control': 'private, no-store',
		'X-Robots-Tag': 'noindex, nofollow',
	};

	if (!isSameOrigin(request)) {
		return new Response(JSON.stringify({ ok: false, error: 'Cross-origin request blocked.' }), { status: 403, headers });
	}
	if (!isAdminConfigured()) {
		return new Response(JSON.stringify({ ok: false, error: 'ADMIN_SECRET is not configured.' }), { status: 503, headers });
	}

	let password = '';
	try {
		const body = (await request.json()) as { password?: string };
		password = typeof body.password === 'string' ? body.password : '';
	} catch {
		return new Response(JSON.stringify({ ok: false, error: 'Invalid JSON body.' }), { status: 400, headers });
	}

	if (!verifyPassword(password)) {
		return new Response(JSON.stringify({ ok: false, error: 'Incorrect password.' }), { status: 401, headers });
	}

	setAdminSession(cookies, url);
	return new Response(JSON.stringify({ ok: true }), { status: 200, headers });
};
