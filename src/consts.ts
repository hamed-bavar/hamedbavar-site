// Site-wide settings. Change them here, not in the pages.

export const SITE_TITLE = 'Hamed Bavar';
export const SITE_DESCRIPTION =
	'Notes from building one support agent in the open. Each post is one change I made, what I measured, and where the number stops being true.';

export const AUTHOR = {
	name: 'Hamed Bavar',
	role: 'Software engineer, building LLM products',
	photo: '/hamed.jpg',
	email: 'hamedbavarnegin@gmail.com',
	// Leave empty ('') to hide every LinkedIn link.
	linkedin: 'https://www.linkedin.com/in/hamedbavarnegin/',
	github: 'https://github.com/hamed-bavar',
};

// Topics a post can have. Add one here before using it in a post.
export const TOPICS = ['Agents', 'Evals', 'RAG', 'Observability'] as const;

export const SERIES: Record<string, { title: string; parts: number }> = {
	'support-agent': { title: 'Making one support agent reliable', parts: 6 },
};
