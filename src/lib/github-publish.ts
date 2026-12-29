const SLUG_RE = /^[a-z0-9][a-z0-9-]*$/;

const AUTHOR = {
	name: 'Hamed Bavar',
	email: 'hamedbavarnegin@gmail.com',
};

export interface PublishResult {
	ok: boolean;
	alreadyInState?: boolean;
	commitSha?: string;
	commitUrl?: string;
	publicUrl?: string;
	error?: string;
	status?: number;
}

function getGitHubConfig() {
	const token = (process.env.GITHUB_TOKEN ?? import.meta.env.GITHUB_TOKEN ?? '').trim();
	const repo = (process.env.GITHUB_REPO ?? import.meta.env.GITHUB_REPO ?? 'hamed-bavar/hamedbavar-site').trim();
	const branch = (process.env.GITHUB_BRANCH ?? import.meta.env.GITHUB_BRANCH ?? 'main').trim();
	return { token, repo, branch };
}

export function isPublishConfigured(): boolean {
	return getGitHubConfig().token.length > 0;
}

export function updateDraftFrontmatter(source: string, nextDraft: boolean): { updated: string; changed: boolean } {
	const match = source.match(/^(---\r?\n)([\s\S]*?)(\r?\n---)/);
	if (!match) {
		throw new Error('Could not parse YAML frontmatter.');
	}
	const [full, open, fm, close] = match;
	const newline = open.includes('\r\n') ? '\r\n' : '\n';
	const draftLineRe = /^draft\s*:\s*(true|false)\s*$/m;
	let newFm: string;

	if (draftLineRe.test(fm)) {
		newFm = fm.replace(draftLineRe, `draft: ${nextDraft ? 'true' : 'false'}`);
	} else {
		newFm = `${fm}${newline}draft: ${nextDraft ? 'true' : 'false'}`;
	}

	if (newFm === fm) {
		return { updated: source, changed: false };
	}
	return {
		updated: `${open}${newFm}${close}${source.slice(full.length)}`,
		changed: true,
	};
}

export async function setPostPublishedState(slug: string, publish: boolean): Promise<PublishResult> {
	if (!SLUG_RE.test(slug)) {
		return { ok: false, status: 400, error: 'Invalid post slug.' };
	}

	const { token, repo, branch } = getGitHubConfig();
	if (!token) {
		return { ok: false, status: 503, error: 'GITHUB_TOKEN is not configured in Vercel environment variables.' };
	}

	const headers: Record<string, string> = {
		Accept: 'application/vnd.github+json',
		Authorization: `Bearer ${token}`,
		'X-GitHub-Api-Version': '2022-11-28',
		'User-Agent': 'hamedbavar-site-admin',
	};

	const candidates = [`src/content/blog/${slug}/index.mdx`, `src/content/blog/${slug}/index.md`];
	let filePath = '';
	let fileData: { sha: string; content: string } | null = null;

	for (const candidate of candidates) {
		const res = await fetch(
			`https://api.github.com/repos/${repo}/contents/${candidate}?ref=${encodeURIComponent(branch)}`,
			{ headers },
		);
		if (res.ok) {
			filePath = candidate;
			fileData = (await res.json()) as { sha: string; content: string };
			break;
		}
		if (res.status !== 404) {
			const detail = await res.text();
			return { ok: false, status: 502, error: `GitHub read failed (${res.status}): ${detail.slice(0, 200)}` };
		}
	}

	if (!fileData || !filePath) {
		return { ok: false, status: 404, error: `Post file not found on GitHub for slug "${slug}".` };
	}

	const currentText = Buffer.from(fileData.content.replace(/\n/g, ''), 'base64').toString('utf8');
	const { updated, changed } = updateDraftFrontmatter(currentText, !publish);

	if (!changed) {
		return {
			ok: true,
			alreadyInState: true,
			publicUrl: `/blog/${slug}/`,
		};
	}

	const actionWord = publish ? 'Publish' : 'Unpublish';
	const putRes = await fetch(`https://api.github.com/repos/${repo}/contents/${filePath}`, {
		method: 'PUT',
		headers: { ...headers, 'Content-Type': 'application/json' },
		body: JSON.stringify({
			message: `${actionWord} ${slug}`,
			content: Buffer.from(updated, 'utf8').toString('base64'),
			sha: fileData.sha,
			branch,
			author: AUTHOR,
			committer: AUTHOR,
		}),
	});

	if (!putRes.ok) {
		const detail = await putRes.text();
		return { ok: false, status: 502, error: `GitHub commit failed (${putRes.status}): ${detail.slice(0, 240)}` };
	}

	const committed = (await putRes.json()) as { commit?: { sha?: string; html_url?: string } };
	return {
		ok: true,
		commitSha: committed.commit?.sha,
		commitUrl: committed.commit?.html_url,
		publicUrl: `/blog/${slug}/`,
	};
}
