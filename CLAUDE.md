# hamedbavar-site

Personal project. Commit solely as `Hamed Bavar <hamedbavarnegin@gmail.com>`; push to github.com/hamed-bavar.
No AI author or co-author lines in commits.

- Posts live in `src/content/blog/<yyyy-mm>-<slug>/index.mdx`. Place `social.png` (1200x630) next to `index.mdx` and reference `socialImage: ./social.png` for the post cover, Writing list thumbnail, and OpenGraph preview.
- `result` in frontmatter is optional and is not rendered as a badge or callout box on the site.
- New posts start as `draft: true`. Drafts show only in `npm run dev`.
- No employer or client names, no private data, no real customer emails in posts or screenshots.
- No posts about quoting or freight.
- Theme colours are CSS variables in `src/styles/global.css` (`:root` = light, `.dark` = dark). Keep both in step.
- Use shadcn components from `src/components/ui/`; React islands only where the page needs JS (theme toggle, topic tabs).
- Build with Node 22.23+ (`.nvmrc`).
