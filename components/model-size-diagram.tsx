'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';

// Illustrative sizes for a 10-million-row Sales table, before and after the fixes on the
// Reduce Model Size page. Not measured from a real model; the proportions are what matter.
interface Col {
  name: string;
  type: string;
  distinct: string;
  mb: number;
  badge?: string;
  fix?: string;
  hidden?: boolean;
}

const BEFORE: Col[] = [
  { name: 'OrderDateTime', type: 'date/time', distinct: '9.6 million', mb: 420, badge: '1', fix: 'Split into date + time' },
  { name: 'TransactionID', type: 'text', distinct: '10 million', mb: 330, badge: '2', fix: 'Removed' },
  { name: 'Comment', type: 'text', distinct: '3.1 million', mb: 180, badge: '3', fix: 'Removed' },
  { name: 'Amount', type: 'decimal', distinct: '2.4 million', mb: 120, badge: '4', fix: 'Rounded to cents' },
  { name: 'ProductKey', type: 'whole number', distinct: '5,000', mb: 18 },
  { name: 'StoreKey', type: 'whole number', distinct: '300', mb: 6 },
  { name: 'Quantity', type: 'whole number', distinct: '50', mb: 4 },
  { name: 'LocalDateTable_…', type: 'hidden tables', distinct: 'one per date column', mb: 12, badge: '5', fix: 'Auto date/time off', hidden: true },
];

const AFTER: Col[] = [
  { name: 'OrderDate', type: 'date', distinct: '1,826', mb: 5, badge: '1' },
  { name: 'OrderTime', type: 'time, to the minute', distinct: '1,440', mb: 9, badge: '1' },
  { name: 'Amount', type: 'fixed decimal', distinct: '60,000', mb: 45, badge: '4' },
  { name: 'ProductKey', type: 'whole number', distinct: '5,000', mb: 18 },
  { name: 'StoreKey', type: 'whole number', distinct: '300', mb: 6 },
  { name: 'Quantity', type: 'whole number', distinct: '50', mb: 4 },
];

const BADGE: Record<string, string> = {
  '1': 'bg-sky-500',
  '2': 'bg-red-500',
  '3': 'bg-amber-500',
  '4': 'bg-violet-500',
  '5': 'bg-slate-500',
};

const total = (cols: Col[]) => cols.reduce((a, c) => a + c.mb, 0);
const SCALE = Math.max(...BEFORE.map((c) => c.mb));

function Badge({ n }: { n: string }) {
  return (
    <span
      className={cn(
        'inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white',
        BADGE[n],
      )}
    >
      {n}
    </span>
  );
}

export function ModelSizeDiagram() {
  const [after, setAfter] = useState(false);
  const cols = after ? AFTER : BEFORE;
  const sum = total(cols);
  const beforeTotal = total(BEFORE);

  return (
    <div id="model-size-diagram" className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5">
      <p className="mb-1 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        Anatomy of a model&apos;s size
      </p>
      <p className="mb-3 text-xs text-fd-muted-foreground">
        A 10-million-row Sales table, column by column. Sizes are illustrative; the proportions are typical.
      </p>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-full border border-fd-border p-1 text-xs">
          {(['Before', 'After the fixes'] as const).map((label, i) => (
            <button
              key={label}
              type="button"
              onClick={() => setAfter(i === 1)}
              className={cn(
                'rounded-full px-3 py-1 font-medium transition-colors',
                after === (i === 1) ? 'bg-fd-primary text-fd-primary-foreground' : 'text-fd-muted-foreground hover:text-fd-foreground',
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="font-mono text-sm">
          <span className="font-bold">{sum.toLocaleString('en-US')} MB</span>
          {after && (
            <span className="text-emerald-600 dark:text-emerald-400">
              {' '}
              ({Math.round((1 - sum / beforeTotal) * 100)}% smaller)
            </span>
          )}
        </p>
      </div>

      <div className="space-y-2 rounded-lg border border-fd-border bg-fd-background p-3">
        {cols.map((c) => {
          const pct = (c.mb / sum) * 100;
          return (
            <div key={c.name + c.type} className="grid grid-cols-[1.25rem_minmax(0,8.5rem)_1fr_3.5rem] items-center gap-2 text-xs sm:grid-cols-[1.25rem_minmax(0,11rem)_1fr_4.5rem]">
              <span>{c.badge && <Badge n={c.badge} />}</span>
              <span className="min-w-0">
                <span className={cn('block truncate font-mono', c.hidden && 'italic text-fd-muted-foreground')}>{c.name}</span>
                <span className="block truncate text-[10px] text-fd-muted-foreground">
                  {c.type} · {c.distinct} distinct
                </span>
              </span>
              <div className="h-3 rounded bg-fd-secondary">
                <div
                  className={cn('h-3 rounded', c.badge ? BADGE[c.badge] : 'bg-fd-muted-foreground/40', c.badge && 'opacity-70')}
                  style={{ width: `${Math.max(0.8, (c.mb / SCALE) * 100)}%` }}
                />
              </div>
              <span className="text-right font-mono">
                {c.mb} MB
                <span className="block text-[10px] text-fd-muted-foreground">{pct < 1 ? '<1' : Math.round(pct)}%</span>
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-4 space-y-2 text-xs">
        <div className="flex items-start gap-2">
          <Badge n="1" />
          <p>
            <span className="font-semibold text-sky-600 dark:text-sky-400">A date/time with seconds</span> is close to
            one distinct value per row. Split into a date (1,826 values for five years) and a time to the minute (at most
            1,440), the same information takes a few percent of the space.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="2" />
          <p>
            <span className="font-semibold text-red-600 dark:text-red-400">An ID nobody reports on</span> is unique on
            every row, so it barely compresses. Loaded &quot;just in case&quot;, it was the second-largest column.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="3" />
          <p>
            <span className="font-semibold text-amber-600 dark:text-amber-400">Free text</span> is long and mostly
            unique. If people only read it when they drill into a few rows, it belongs in a detail table, not here.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="4" />
          <p>
            <span className="font-semibold text-violet-600 dark:text-violet-400">Unrounded decimals</span> have far more
            distinct values than anyone reads. Rounded to cents, the same column has a fraction of them.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="5" />
          <p>
            <span className="font-semibold">Auto date/time</span> adds a hidden calendar table for every date column.
            Small here, but it grows with every date column the model has.
          </p>
        </div>
        <p className="pl-7 text-fd-muted-foreground">
          The two keys and Quantity, with few distinct values, never mattered: together they were 3% of the model
          before, and they&apos;re unchanged after.
        </p>
      </div>
    </div>
  );
}
