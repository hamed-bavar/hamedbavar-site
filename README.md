# hamedbavar-site

Hamed Bavar's personal site and blog: notes from building one support agent in the open.

Astro + MDX + Tailwind + shadcn/ui, deployed on Vercel. Stone theme with light, dark and system modes.

## Run it

```sh
npm install
npm run dev        # http://localhost:4321, drafts visible
npm run build      # production build, drafts hidden
npm run check      # type check
```

Needs Node 22.23 or newer (see `.nvmrc`).

## Add a post

1. `npm run new "Post title"` creates `src/content/blog/<yyyy-mm>-<slug>/index.mdx` with `draft: true`.
2. Write it. Put images next to the file and use `![alt text](./image.png)`.
3. Fill in `result` (label, number, sample, conditions, limit). The build fails without it.
4. Check it on `npm run dev`.
5. Set `draft: false`, commit, push. Vercel deploys it in about a minute.

## Where things are

- `src/consts.ts`: name, email, LinkedIn URL, topics, series.
- `src/content/blog/`: one folder per post.
- `src/pages/`: Writing (`index.astro`), About, post pages, RSS.
- `src/components/ui/`: shadcn components. Add more with `npx shadcn@latest add <name>`.
- `src/styles/global.css`: theme colours for light and dark.
