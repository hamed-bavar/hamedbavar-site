// @ts-check
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

export default defineConfig({
	site: 'https://www.hamed-bavar.dev',
	adapter: vercel(),
	integrations: [
		mdx(),
		sitemap({
			filter: (page) => !page.includes('/admin') && !page.includes('/preview/') && !page.includes('/api/'),
		}),
		react(),
	],
	redirects: {
		'/blog': '/',
		'/sitemap.xml': '/sitemap-index.xml',
	},
	markdown: {
		shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' } },
	},
	vite: { plugins: [tailwindcss()] },
});
