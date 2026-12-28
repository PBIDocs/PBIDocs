// Checks the DAX function reference (lib/dax-function-reference.ts):
// every card links to a docs page that exists, no function is listed twice, and every DAX
// function page in content/docs/dax is linked from at least one card.
// Anchors are checked by `npm run check:anchors` against the built site.
// Run: npm run check:function-reference

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { DAX_FUNCTIONS } from '../lib/dax-function-reference.ts';
import { M_FUNCTIONS } from '../lib/m-function-reference.ts';

const problems: string[] = [];
const fileFor = (href: string) => `content${href.split('#')[0]}.mdx`;

const seen = new Set<string>();
for (const f of DAX_FUNCTIONS) {
  if (seen.has(f.name)) problems.push(`${f.name}: listed twice`);
  seen.add(f.name);
  if (!existsSync(fileFor(f.href))) problems.push(`${f.name}: ${f.href} has no page`);
}

// Pages about specific functions have a title naming one: FORMAT(), WINDOW() & OFFSET(), MAXX, MINX & AVERAGEX...
const linked = new Set(DAX_FUNCTIONS.map((f) => f.href.split('#')[0]));
for (const file of readdirSync('content/docs/dax')) {
  if (!file.endsWith('.mdx')) continue;
  const title = readFileSync(`content/docs/dax/${file}`, 'utf8').match(/^title:\s*"?(.*?)"?\s*$/m)?.[1] ?? '';
  const aboutFunctions = /\(\)|^[A-Z][A-Z0-9.]+(,| &| vs|$)/.test(title) && !/^DAX\b/.test(title);
  const href = `/docs/dax/${file.replace(/\.mdx$/, '')}`;
  if (aboutFunctions && !linked.has(href)) problems.push(`${href} ("${title}"): a function page with no card in lib/dax-function-reference.ts`);
}

// The M reference (lib/m-function-reference.ts): same rules for content/docs/power-query, where a
// function page's title names an M function such as Table.AddColumn() or Csv.Document().
const mSeen = new Set<string>();
for (const f of M_FUNCTIONS) {
  if (mSeen.has(f.name)) problems.push(`M ${f.name}: listed twice`);
  mSeen.add(f.name);
  if (!existsSync(fileFor(f.href))) problems.push(`M ${f.name}: ${f.href} has no page`);
}
const mLinked = new Set(M_FUNCTIONS.map((f) => f.href.split('#')[0]));
for (const file of readdirSync('content/docs/power-query')) {
  if (!file.endsWith('.mdx')) continue;
  const title = readFileSync(`content/docs/power-query/${file}`, 'utf8').match(/^title:\s*"?(.*?)"?\s*$/m)?.[1] ?? '';
  const href = `/docs/power-query/${file.replace(/\.mdx$/, '')}`;
  if (/\b[A-Z][A-Za-z]*\.[A-Z][A-Za-z]*\(\)/.test(title) && !mLinked.has(href))
    problems.push(`${href} ("${title}"): an M function page with no card in lib/m-function-reference.ts`);
}

if (problems.length) {
  console.error(`Function reference check failed:\n${problems.join('\n')}`);
  process.exit(1);
}
console.log(`Function reference check passed — ${DAX_FUNCTIONS.length} DAX functions on ${linked.size} pages, ${M_FUNCTIONS.length} M functions on ${mLinked.size} pages.`);
