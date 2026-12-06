// npm run new "Post title"  ->  src/content/blog/<yyyy-mm>-<slug>/index.mdx, as a draft
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const title = process.argv.slice(2).join(' ').trim();
if (!title) {
	console.error('Usage: npm run new "Post title"');
	process.exit(1);
}
const today = new Date().toLocaleDateString('sv-SE'); // local date, yyyy-mm-dd
const words = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const slug = `${today.slice(0, 7)}-${words}`;
const dir = join('src', 'content', 'blog', slug);
if (existsSync(dir)) {
	console.error(`Already exists: ${dir}`);
	process.exit(1);
}
mkdirSync(dir, { recursive: true });
writeFileSync(
	join(dir, 'index.mdx'),
	`---
title: "${title.replace(/"/g, '\\"')}"
description: "One sentence: what the reader learns."
pubDate: ${today}
topic: Evals # Agents | Evals | RAG | Observability
result:
  label: "41/50 runs passed"
  number: "41 of 50 runs passed"
  sample: "50 synthetic support emails"
  conditions: "same prompt, temperature 0.2"
  limit: "English only, no attachments"
# series: support-agent
# seriesPart: 1
# linkedinPost: https://www.linkedin.com/posts/...
# repo: https://github.com/hamed-bavar/...
draft: true
---

Start with what happened.

## What I tried

## What I measured

## What I still don't know
`,
);
console.log(`Created ${dir}/index.mdx (draft). Run npm run dev and open http://localhost:4321`);
