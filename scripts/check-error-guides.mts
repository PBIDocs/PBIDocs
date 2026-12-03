// Checks the error finder (lib/error-guides.ts) against content/blog:
// every listed guide has a post, every post labelled Error or Symptom is listed,
// and each guide's own example message finds that guide first.
// Run: npm run check:error-guides

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { ERROR_GUIDES, findErrorGuides } from '../lib/error-guides.ts';

const problems: string[] = [];

for (const g of ERROR_GUIDES) {
  if (!existsSync(`content/blog/${g.slug}.mdx`)) problems.push(`${g.slug}: listed, but there's no post with that slug`);
  const top = findErrorGuides(g.message)[0];
  if (top?.guide.slug !== g.slug)
    problems.push(`${g.slug}: its own message finds ${top ? top.guide.slug : 'nothing'} first; adjust its phrases`);
}

for (const f of readdirSync('content/blog')) {
  const slug = f.replace(/\.mdx$/, '');
  const isError = /^\s+label: "(Error|Symptom)"/m.test(readFileSync(`content/blog/${f}`, 'utf8'));
  if (isError && !ERROR_GUIDES.some((g) => g.slug === slug))
    problems.push(`${slug}: an Error or Symptom post that isn't in lib/error-guides.ts`);
}

if (problems.length) {
  console.error(`Error guide check failed:\n${problems.join('\n')}`);
  process.exit(1);
}
console.log(`Error guide check passed — ${ERROR_GUIDES.length} guides, each found by its own message.`);
