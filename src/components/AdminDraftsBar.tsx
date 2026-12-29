import { useEffect, useState } from 'react';

interface DraftSummary {
	slug: string;
	title: string;
	description: string;
	topic: string;
	date: string;
	minutes: number;
	previewHref: string;
}

export function AdminDraftsBar() {
	const [drafts, setDrafts] = useState<DraftSummary[] | null>(null);
	const [canPublish, setCanPublish] = useState(false);
	const [busySlug, setBusySlug] = useState<string | null>(null);
	const [statusMap, setStatusMap] = useState<Record<string, string>>({});

	useEffect(() => {
		// Only fetch if the owner's non-secret UI hint cookie is present.
		if (!document.cookie.split('; ').includes('hb_admin_ui=1')) return;
		fetch('/api/admin/drafts', { cache: 'no-store' })
			.then((r) => (r.ok ? r.json() : null))
			.then((data) => {
				if (data?.ok && Array.isArray(data.drafts)) {
					setCanPublish(Boolean(data.canPublish));
					setDrafts(data.drafts);
				}
			})
			.catch(() => {});
	}, []);

	if (!drafts || drafts.length === 0) return null;

	async function publishDraft(slug: string) {
		if (!window.confirm(`Publish "${slug}" so everyone can see it?`)) return;
		setBusySlug(slug);
		setStatusMap((m) => ({ ...m, [slug]: 'Committing to GitHub...' }));
		try {
			const res = await fetch('/api/admin/publish', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ slug, publish: true }),
			});
			const data = await res.json();
			if (!res.ok || !data.ok) {
				setStatusMap((m) => ({ ...m, [slug]: data.error || 'Failed to publish.' }));
				setBusySlug(null);
				return;
			}
			setStatusMap((m) => ({ ...m, [slug]: 'Committed! Vercel is deploying (~30s)...' }));
		} catch {
			setStatusMap((m) => ({ ...m, [slug]: 'Network error.' }));
			setBusySlug(null);
		}
	}

	return (
		<section className="mb-10 rounded-xl border border-amber-500/30 bg-amber-500/5 p-5">
			<div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
				<span className="text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-300">
					Drafts · only visible to you
				</span>
				<a href="/admin" className="text-xs font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground">
					Open admin →
				</a>
			</div>
			<div className="flex flex-col gap-3">
				{drafts.map((d) => (
					<div key={d.slug} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-background/80 px-4 py-3">
						<div className="min-w-0 flex-1">
							<a href={d.previewHref} className="font-semibold text-foreground hover:underline underline-offset-4">
								{d.title}
							</a>
							<div className="mt-0.5 text-xs text-muted-foreground">
								{d.topic} · {d.date} · {d.minutes} min read
							</div>
							{statusMap[d.slug] && (
								<div className="mt-1 text-xs text-amber-700 dark:text-amber-300">{statusMap[d.slug]}</div>
							)}
						</div>
						<div className="flex shrink-0 items-center gap-2">
							<a
								href={d.previewHref}
								className="inline-flex h-8 items-center rounded-md border px-3 text-xs font-medium hover:bg-accent"
							>
								Preview
							</a>
							<button
								type="button"
								disabled={!canPublish || busySlug === d.slug}
								onClick={() => publishDraft(d.slug)}
								className="inline-flex h-8 items-center rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground hover:opacity-90 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
							>
								{busySlug === d.slug ? 'Publishing...' : 'Publish'}
							</button>
						</div>
					</div>
				))}
			</div>
		</section>
	);
}
