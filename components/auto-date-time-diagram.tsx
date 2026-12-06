'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';

// The three columns from the Auto Date/Time page. Rows are whole calendar years from the
// column's earliest to its latest date (5, 76, and 7,977 years).
const COLUMNS = [
  { column: 'Sales[OrderDate]', range: '2021–2025', rows: 1826, years: 5, badge: '1' },
  { column: 'Customer[BirthDate]', range: '1931–2006', rows: 27759, years: 76, badge: '2' },
  { column: 'Contract[ContractEnd]', range: '2023–9999', rows: 2913539, years: 7977, badge: '3' },
];
const MAX_LOG = Math.log10(3_000_000);
const width = (rows: number) => `${Math.max(4, (Math.log10(rows) / MAX_LOG) * 100)}%`;

const BADGE: Record<string, string> = {
  '1': 'bg-sky-500',
  '2': 'bg-amber-500',
  '3': 'bg-red-500',
  '4': 'bg-emerald-500',
};

function Badge({ n, className }: { n: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white',
        BADGE[n],
        className,
      )}
    >
      {n}
    </span>
  );
}

export function AutoDateTimeDiagram() {
  const [on, setOn] = useState(true);
  const hiddenRows = COLUMNS.reduce((a, c) => a + c.rows, 0);

  return (
    <div id="auto-date-time-diagram" className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5">
      <p className="mb-1 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        Anatomy of auto date/time
      </p>
      <p className="mb-3 text-xs text-fd-muted-foreground">
        Three date columns, with the option on and with one date table instead. Bar lengths use a log scale.
      </p>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-full border border-fd-border p-1 text-xs">
          {(['Auto date/time on', 'One date table'] as const).map((label, i) => (
            <button
              key={label}
              type="button"
              onClick={() => setOn(i === 0)}
              className={cn(
                'rounded-full px-3 py-1 font-medium transition-colors',
                on === (i === 0) ? 'bg-fd-primary text-fd-primary-foreground' : 'text-fd-muted-foreground hover:text-fd-foreground',
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="font-mono text-xs">
          Hidden calendar rows:{' '}
          <span className={cn('font-bold', on ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400')}>
            {on ? hiddenRows.toLocaleString('en-US') : '0'}
          </span>
        </p>
      </div>

      {on ? (
        <div className="space-y-2 rounded-lg border border-fd-border bg-fd-background p-3">
          {COLUMNS.map((c) => (
            <div key={c.column} className="grid grid-cols-[1.25rem_minmax(0,9.5rem)_1fr] items-center gap-2 text-xs sm:grid-cols-[1.25rem_minmax(0,12rem)_1fr]">
              <Badge n={c.badge} />
              <span className="min-w-0">
                <span className="block truncate font-mono">{c.column}</span>
                <span className="block truncate font-mono text-[10px] text-fd-muted-foreground italic">
                  → LocalDateTable_…
                </span>
              </span>
              <span className="min-w-0">
                <span className="block h-3 rounded bg-fd-secondary">
                  <span className={cn('block h-3 rounded opacity-70', BADGE[c.badge])} style={{ width: width(c.rows) }} />
                </span>
                <span className="mt-0.5 block text-[10px] text-fd-muted-foreground">
                  {c.rows.toLocaleString('en-US')} rows · {c.range} · {c.years.toLocaleString('en-US')} years
                </span>
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2 rounded-lg border border-fd-border bg-fd-background p-3 text-xs">
          <div className="grid grid-cols-[1.25rem_minmax(0,9.5rem)_1fr] items-center gap-2 sm:grid-cols-[1.25rem_minmax(0,12rem)_1fr]">
            <Badge n="4" />
            <span className="min-w-0">
              <span className="block truncate font-mono font-semibold">&apos;Date&apos;</span>
              <span className="block truncate text-[10px] text-fd-muted-foreground">one marked date table</span>
            </span>
            <span className="min-w-0">
              <span className="block h-3 rounded bg-fd-secondary">
                <span className={cn('block h-3 rounded opacity-70', BADGE['4'])} style={{ width: width(1826) }} />
              </span>
              <span className="mt-0.5 block text-[10px] text-fd-muted-foreground">1,826 rows · 2021–2025 · visible</span>
            </span>
          </div>
          <ol className="list-none space-y-1 pl-7 text-fd-muted-foreground">
            <li>
              <span className="font-mono text-fd-foreground">Sales[OrderDate]</span> → related to{' '}
              <span className="font-mono">&apos;Date&apos;[Date]</span>
            </li>
            <li>
              <span className="font-mono text-fd-foreground">Contract[ContractEnd]</span> → related too, with 9999-12-31
              replaced by blank in Power Query
            </li>
            <li>
              <span className="font-mono text-fd-foreground">Customer[BirthDate]</span> → stays a plain column; age
              bands come from a calculated column, not a calendar
            </li>
          </ol>
        </div>
      )}

      <div className="mt-4 space-y-2 text-xs">
        <div className="flex items-start gap-2">
          <Badge n="1" className="mt-0.5" />
          <p>
            <span className="font-semibold text-sky-600 dark:text-sky-400">One calendar per column</span> — every date
            column in an Import table gets its own hidden table, unless it&apos;s on the many side of a relationship. Two
            visuals sliced by &quot;year&quot; can be using two different calendars.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="2" className="mt-0.5" />
          <p>
            <span className="font-semibold text-amber-600 dark:text-amber-400">Whole years, earliest to latest</span> —
            a birth date column spans 76 years, so its calendar has 27,759 rows for a column nobody slices by day.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="3" className="mt-0.5" />
          <p>
            <span className="font-semibold text-red-600 dark:text-red-400">One placeholder date</span> — a single{' '}
            <span className="font-mono">9999-12-31</span> stretches the calendar to the year 9999: almost 2.9 million
            rows, for one column.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="4" className="mt-0.5" />
          <p>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">One date table</span> — turn the
            option off, relate the columns that need a calendar to one marked date table, and every visual slices by
            the same years, with fiscal columns if you need them.
          </p>
        </div>
      </div>
    </div>
  );
}
