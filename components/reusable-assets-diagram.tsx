'use client';

import { useState } from 'react';
import { Check, Minus, Radio } from 'lucide-react';
import { cn } from '@/lib/cn';

// What each way of reusing Power BI work carries, from Microsoft's documentation on
// templates (.pbit: pages, model definition, queries and parameters, no data) and
// data source files (.pbids: one connection; no credentials, tables, or schema).

type Cell = 'yes' | 'no' | 'live';
type Key = 'pbix' | 'pbit' | 'pbids' | 'shared';

const OPTIONS: { key: Key; label: string; sub: string }[] = [
  { key: 'pbix', label: '.pbix', sub: 'Report file' },
  { key: 'pbit', label: '.pbit', sub: 'Template' },
  { key: 'pbids', label: '.pbids', sub: 'Data source file' },
  { key: 'shared', label: 'Shared model', sub: 'Published once' },
];

const ROWS: { what: string; cells: Record<Key, Cell> }[] = [
  { what: 'Report pages and visuals', cells: { pbix: 'yes', pbit: 'yes', pbids: 'no', shared: 'no' } },
  { what: 'Model: tables, relationships, measures', cells: { pbix: 'yes', pbit: 'yes', pbids: 'no', shared: 'live' } },
  { what: 'Queries and parameters', cells: { pbix: 'yes', pbit: 'yes', pbids: 'no', shared: 'live' } },
  { what: 'A data source connection', cells: { pbix: 'yes', pbit: 'yes', pbids: 'yes', shared: 'live' } },
  { what: 'The data', cells: { pbix: 'yes', pbit: 'no', pbids: 'no', shared: 'live' } },
];

const OPENS: Record<Key, { title: string; body: string }> = {
  pbix: {
    title: 'You get a full copy, data included',
    body: 'Everything travels, including every row. Fine between colleagues who may see the data; the wrong choice for anyone who should only get the design.',
  },
  pbit: {
    title: 'You get your own model, without the data',
    body: 'Desktop asks for any parameter values, then for the data location, and you connect with your own credentials. Each person ends up with a separate copy of the model.',
  },
  pbids: {
    title: 'You get a head start on Get Data',
    body: 'Desktop asks you to sign in, then opens the Navigator for that one source. You pick the tables and build the model and report yourself.',
  },
  shared: {
    title: 'You get one model, used live by every report',
    body: 'Nothing is copied. Reports connect to the published model, so a fix to a measure reaches all of them. Authors need Build permission.',
  },
};

function CellMark({ c }: { c: Cell }) {
  if (c === 'yes')
    return (
      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
        <Check className="size-4" />
        <span className="sr-only">Included</span>
      </span>
    );
  if (c === 'live')
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-600 dark:text-sky-400">
        <Radio className="size-3.5" /> live
      </span>
    );
  return (
    <span className="inline-flex text-fd-muted-foreground/50">
      <Minus className="size-4" />
      <span className="sr-only">Not included</span>
    </span>
  );
}

export function ReusableAssetsDiagram() {
  const [pick, setPick] = useState<Key>('pbit');

  return (
    <div id="reusable-assets-diagram" className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5">
      <p className="mb-1 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        What each option carries
      </p>
      <p className="mb-3 text-xs text-fd-muted-foreground">Pick one to see what the person on the other end gets.</p>

      <div className="mb-3 flex flex-wrap gap-1 rounded-2xl border border-fd-border p-1 text-xs sm:inline-flex sm:rounded-full">
        {OPTIONS.map((o) => (
          <button
            key={o.key}
            type="button"
            aria-pressed={pick === o.key}
            onClick={() => setPick(o.key)}
            className={cn(
              'rounded-full px-3 py-1 font-medium transition-colors',
              pick === o.key ? 'bg-fd-primary text-fd-primary-foreground' : 'text-fd-muted-foreground hover:text-fd-foreground',
            )}
          >
            {o.label}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-lg border border-fd-border bg-fd-background">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-fd-muted-foreground">
              <th className="px-3 py-2 text-left font-medium uppercase">Travels with it</th>
              {OPTIONS.map((o) => (
                <th
                  key={o.key}
                  className={cn('px-3 py-2 text-center font-medium', pick === o.key && 'bg-fd-primary/10 text-fd-foreground')}
                >
                  <span className="block font-mono">{o.label}</span>
                  <span className="block text-[10px] font-normal">{o.sub}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.what} className="border-t border-fd-border">
                <td className="px-3 py-2">{r.what}</td>
                {OPTIONS.map((o) => (
                  <td key={o.key} className={cn('px-3 py-2 text-center', pick === o.key ? 'bg-fd-primary/10' : 'opacity-60')}>
                    <CellMark c={r.cells[o.key]} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 rounded-lg border border-fd-primary/40 bg-fd-primary/5 p-3 text-xs">
        <p className="mb-1 font-semibold text-fd-foreground">{OPENS[pick].title}</p>
        <p className="text-fd-muted-foreground">{OPENS[pick].body}</p>
      </div>

      <p className="mt-3 text-[11px] text-fd-muted-foreground">
        <span className="inline-flex items-center gap-1 font-semibold text-sky-600 dark:text-sky-400">
          <Radio className="size-3" /> live
        </span>{' '}
        means it isn&apos;t copied: reports use the published model directly.
      </p>
    </div>
  );
}
