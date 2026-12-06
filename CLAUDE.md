# hamedbavar-site

Personal project. Commit as `hamed-bavar` <hamedbavarnegin@gmail.com>; push to github.com/hamed-bavar.
No Claude author/co-author lines in commits.

- Posts live in `src/content/blog/<slug>/index.mdx`. Every post needs the `result` block (number, sample,
  conditions, limit); the schema in `src/content.config.ts` enforces it.
- New posts start as `draft: true`. Drafts show only in `npm run dev`.
- No employer or client names, no private data, no real customer emails in posts or screenshots.
- No posts about quoting or freight.
- Theme colours are CSS variables in `src/styles/global.css` (`:root` = light, `.dark` = dark). Keep both in step.
- Use shadcn components from `src/components/ui/`; React islands only where the page needs JS (theme toggle, topic tabs).
- Build with Node 22.23+ (`.nvmrc`).
