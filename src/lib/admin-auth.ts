import { createHmac, timingSafeEqual } from 'node:crypto';
import type { AstroCookies } from 'astro';

export const ADMIN_COOKIE = 'hb_admin';
export const ADMIN_UI_COOKIE = 'hb_admin_ui';
const SESSION_SECONDS = 60 * 60 * 24 * 30; // 30 days

function getSecret(): string | null {
	const raw = process.env.ADMIN_SECRET ?? import.meta.env.ADMIN_SECRET;
	return raw && raw.trim().length >= 8 ? raw.trim() : null;
}

export function isAdminConfigured(): boolean {
	return getSecret() !== null;
}

function sign(payload: string, secret: string): string {
	return createHmac('sha256', secret).update(`hb-admin-v1:${payload}`).digest('base64url');
}

function safeEqual(a: string, b: string): boolean {
	const bufA = Buffer.from(a, 'utf8');
	const bufB = Buffer.from(b, 'utf8');
	if (bufA.length !== bufB.length) return false;
	return timingSafeEqual(bufA, bufB);
}

export function verifyPassword(input: string): boolean {
	const secret = getSecret();
	if (!secret || !input) return false;
	return safeEqual(input.trim(), secret);
}

export function createSessionToken(): string | null {
	const secret = getSecret();
	if (!secret) return null;
	const exp = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
	const sig = sign(exp, secret);
	return `${exp}.${sig}`;
}

export function isAdmin(cookies: AstroCookies): boolean {
	const secret = getSecret();
	if (!secret) return false;
	const token = cookies.get(ADMIN_COOKIE)?.value;
	if (!token) return false;
	const parts = token.split('.');
	if (parts.length !== 2) return false;
	const [expStr, sig] = parts;
	const exp = Number(expStr);
	if (!Number.isFinite(exp) || exp <= Math.floor(Date.now() / 1000)) return false;
	const expected = sign(expStr, secret);
	return safeEqual(sig, expected);
}

export function setAdminSession(cookies: AstroCookies, requestUrl: URL): boolean {
	const token = createSessionToken();
	if (!token) return false;
	const secure = requestUrl.protocol === 'https:';
	cookies.set(ADMIN_COOKIE, token, {
		httpOnly: true,
		secure,
		sameSite: 'lax',
		path: '/',
		maxAge: SESSION_SECONDS,
	});
	// Non-secret flag so static pages only fetch /api/admin/drafts for the logged-in owner.
	cookies.set(ADMIN_UI_COOKIE, '1', {
		httpOnly: false,
		secure,
		sameSite: 'lax',
		path: '/',
		maxAge: SESSION_SECONDS,
	});
	return true;
}

export function clearAdminSession(cookies: AstroCookies): void {
	cookies.delete(ADMIN_COOKIE, { path: '/' });
	cookies.delete(ADMIN_UI_COOKIE, { path: '/' });
}

export function isSameOrigin(request: Request): boolean {
	const reqHost = new URL(request.url).host;
	const origin = request.headers.get('origin');
	if (origin) {
		try {
			return new URL(origin).host === reqHost;
		} catch {
			return false;
		}
	}
	const referer = request.headers.get('referer');
	if (referer) {
		try {
			return new URL(referer).host === reqHost;
		} catch {
			return false;
		}
	}
	return false;
}
