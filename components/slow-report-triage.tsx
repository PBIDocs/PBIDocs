'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/cn';

// A two-question triage for "my report is slow". The categories are Performance Analyzer's
// own (DAX query, Direct query, Visual display, Other); each answer points to the PBIDocs
// page that covers the fix.

type Where = 'page' | 'refresh' | 'file';
type Category = 'dax' | 'direct' | 'display' | 'other';

interface Answer {
  title: string;
  cause: string;
  fixes: string[];
  links: { href: string; label: string }[];
}

const WHERE: { id: Where; label: string; hint: string }[] = [
  { id: 'page', label: 'Opening a page, or clicking a slicer', hint: 'Visuals spin before they show numbers' },
  { id: 'refresh', label: 'Refreshing the data', hint: 'Refresh takes minutes, or times out' },
  { id: 'file', label: 'Everything: the file is huge', hint: 'Saving, publishing, and refresh are all slow' },
];

const CATEGORIES: { id: Category; label: string; hint: string }[] = [
  { id: 'dax', label: 'DAX query', hint: 'The measure or model takes the time' },
  { id: 'direct', label: 'Direct query', hint: 'Waiting on the source database' },
  { id: 'display', label: 'Visual display', hint: 'Drawing the visual takes the time' },
  { id: 'other', label: 'Other', hint: 'Waiting behind other visuals' },
];

const PAGE_ANSWERS: Record<Category, Answer> = {
  dax: {
    title: 'A slow measure, or a model that makes measures slow',
    cause: 'The engine spends the time calculating. Usually an iterator over a big table, FILTER over a whole table inside CALCULATE, or a model that isn\'t a star schema.',
    fixes: [
      'Copy query, run it in DAX query view or DAX Studio, and time it alone',
      'Filter a column instead of a whole table inside CALCULATE',
      'Store repeated expressions in variables',
    ],
    links: [
      { href: '/docs/dax/performance', label: 'DAX performance' },
      { href: '/docs/modeling/star-schema', label: 'Star schema' },
    ],
  },
  direct: {
    title: 'The source database is the bottleneck',
    cause: 'In DirectQuery, every visual sends a query to the source, so the source\'s speed is the report\'s speed.',
    fixes: [
      'Tune the source: indexes, or a summarized view to query',
      'Import the tables that don\'t need to be live',
      'Add an aggregation table so most visuals never reach the source',
    ],
    links: [
      { href: '/docs/modeling/storage-modes', label: 'Storage modes' },
      { href: '/docs/modeling/aggregations', label: 'Aggregations' },
    ],
  },
  display: {
    title: 'The visual is drawing too much',
    cause: 'Too many data points, images, or a heavy custom visual. The query was fast; drawing it wasn\'t.',
    fixes: [
      'Plot fewer points: by month instead of by day over ten years',
      'Use a built-in visual instead of a heavy custom one',
      'Summarize before plotting',
    ],
    links: [{ href: '/docs/visuals/performance-analyzer#visual-display-is-high', label: 'Visual display is high' }],
  },
  other: {
    title: 'Too many visuals on one page',
    cause: 'Visuals don\'t all run at once. Each one can be fast while the page is slow, because the rest wait in a queue.',
    fixes: [
      'Combine KPI cards into one multi-row card or table',
      'Move detail to a drillthrough page',
      'Split one crowded page into two',
    ],
    links: [
      { href: '/docs/visuals/performance-analyzer#other-is-high', label: 'Other is high' },
      { href: '/docs/visuals/drillthrough', label: 'Drillthrough' },
    ],
  },
};

const OTHER_ANSWERS: Record<Exclude<Where, 'page'>, Answer> = {
  refresh: {
    title: 'Power Query is doing work the source could do',
    cause: 'When query folding breaks, every step after it runs on your machine or the gateway against the full table. Reloading years of unchanged history every night makes it worse.',
    fixes: [
      'Find the step where View Native Query goes gray, and move filters before it',
      'Set up incremental refresh so only recent days reload',
      'Remove columns you don\'t use, at the start of the query',
    ],
    links: [
      { href: '/blog/refresh-suddenly-slow-query-folding-broke', label: 'Refresh suddenly got slower' },
      { href: '/docs/power-bi-service/incremental-refresh', label: 'Incremental refresh' },
    ],
  },
  file: {
    title: 'The model is bigger than it needs to be',
    cause: 'A few columns usually take most of the space: a date/time with seconds, a unique ID on the fact table, long text nobody uses. Bigger models refresh slower and query slower.',
    fixes: [
      'Find the biggest columns with DAX Studio\'s View Metrics, or the health check below',
      'Remove unused columns instead of hiding them',
      'Split date/time into a date and a time, and turn off Auto date/time',
    ],
    links: [
      { href: '/docs/modeling/model-size', label: 'Reduce model size' },
      { href: '/docs/modeling/auto-date-time', label: 'Auto date/time' },
    ],
  },
};

function Badge({ n, className }: { n: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white',
        className,
      )}
    >
      {n}
    </span>
  );
}

function Choice({ active, onClick, label, hint }: { active: boolean; onClick: () => void; label: string; hint: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'rounded-lg border p-3 text-left text-sm transition-colors',
        active ? 'border-fd-primary bg-fd-primary/10' : 'border-fd-border bg-fd-background hover:border-fd-primary/50',
      )}
    >
      <span className="block font-medium">{label}</span>
      <span className="block text-xs text-fd-muted-foreground">{hint}</span>
    </button>
  );
}

export function SlowReportTriage() {
  const [where, setWhere] = useState<Where | null>(null);
  const [cat, setCat] = useState<Category | null>(null);

  const answer: Answer | null =
    where === 'page' ? (cat ? PAGE_ANSWERS[cat] : null) : where ? OTHER_ANSWERS[where] : null;

  return (
    <div id="slow-report-triage" className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
          Find the slow layer in two questions
        </p>
        {where && (
          <button
            type="button"
            onClick={() => {
              setWhere(null);
              setCat(null);
            }}
            className="inline-flex items-center gap-1 text-xs text-fd-muted-foreground hover:text-fd-foreground"
          >
            <RotateCcw className="size-3" /> Start over
          </button>
        )}
      </div>

      <p className="mb-2 flex items-center gap-2 text-sm font-medium">
        <Badge n="1" className="bg-fd-primary" /> What&apos;s slow?
      </p>
      <div className="grid gap-2 sm:grid-cols-3">
        {WHERE.map((w) => (
          <Choice
            key={w.id}
            active={where === w.id}
            onClick={() => {
              setWhere(w.id);
              setCat(null);
            }}
            label={w.label}
            hint={w.hint}
          />
        ))}
      </div>

      {where === 'page' && (
        <>
          <p className="mt-4 mb-2 flex items-center gap-2 text-sm font-medium">
            <Badge n="2" className="bg-fd-primary" /> In Performance Analyzer, which time is biggest for the slowest
            visual?
          </p>
          <div className="grid gap-2 sm:grid-cols-4">
            {CATEGORIES.map((c) => (
              <Choice key={c.id} active={cat === c.id} onClick={() => setCat(c.id)} label={c.label} hint={c.hint} />
            ))}
          </div>
          {!cat && (
            <p className="mt-2 text-xs text-fd-muted-foreground">
              Not recorded yet? In Desktop: <strong>Optimize → Performance Analyzer → Start recording → Refresh visuals</strong>.
            </p>
          )}
        </>
      )}

      {answer && (
        <div className="mt-4 rounded-lg border border-emerald-500/40 bg-emerald-500/5 p-4">
          <p className="mb-1 flex items-center gap-2 text-sm font-semibold">
            <Badge n={where === 'page' ? '3' : '2'} className="bg-emerald-500" /> {answer.title}
          </p>
          <p className="mb-3 text-sm text-fd-muted-foreground">{answer.cause}</p>
          <ul className="mb-3 list-disc space-y-1 pl-5 text-sm">
            {answer.fixes.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {answer.links.map((l) => (
              <Link key={l.href} href={l.href} className="inline-flex items-center gap-1 font-medium text-fd-primary hover:underline">
                {l.label} <ArrowRight className="size-3.5" />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
