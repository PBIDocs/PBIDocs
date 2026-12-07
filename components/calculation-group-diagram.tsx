'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';

// Sales 1,200 (PY 1,000, YTD 3,400); Cost 800 (PY 700, YTD 2,300); Margin % = (Sales - Cost) / Sales.
type Item = 'Current' | 'PY' | 'YoY %' | 'YTD';
const ITEMS: Item[] = ['Current', 'PY', 'YoY %', 'YTD'];

const EXPR: Record<Item, string> = {
  Current: 'SELECTEDMEASURE ()',
  PY: "CALCULATE ( SELECTEDMEASURE (), SAMEPERIODLASTYEAR ( 'Date'[Date] ) )",
  'YoY %': 'DIVIDE ( SELECTEDMEASURE () - [PY value], [PY value] )',
  YTD: "IF ( ISSELECTEDMEASURE ( [Margin %] ), SELECTEDMEASURE (),\n    CALCULATE ( SELECTEDMEASURE (), DATESYTD ( 'Date'[Date] ) ) )",
};

const ROWS: { measure: string; values: Record<Item, string>; note?: Partial<Record<Item, 'warn' | 'pass'>> }[] = [
  { measure: '[Sales]', values: { Current: '1,200', PY: '1,000', 'YoY %': '20.0%', YTD: '3,400' } },
  { measure: '[Cost]', values: { Current: '800', PY: '700', 'YoY %': '14.3%', YTD: '2,300' } },
  {
    measure: '[Margin %]',
    values: { Current: '33.3%', PY: '30.0%', 'YoY %': '11.1%', YTD: '33.3%' },
    note: { 'YoY %': 'warn', YTD: 'pass' },
  },
];

const BADGE: Record<string, string> = {
  '1': 'bg-sky-500',
  '2': 'bg-violet-500',
  '3': 'bg-amber-500',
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

function resolved(item: Item, measure: string): string {
  if (item === 'YTD' && measure === '[Margin %]') return `${measure}   -- ISSELECTEDMEASURE matched: passed through unchanged`;
  if (item === 'YTD') return `CALCULATE ( ${measure}, DATESYTD ( 'Date'[Date] ) )`;
  if (item === 'YoY %')
    return `DIVIDE (\n    ${measure} - CALCULATE ( ${measure}, SAMEPERIODLASTYEAR ( 'Date'[Date] ) ),\n    CALCULATE ( ${measure}, SAMEPERIODLASTYEAR ( 'Date'[Date] ) )\n)`;
  return EXPR[item].replaceAll('SELECTEDMEASURE ()', measure);
}

export function CalculationGroupDiagram() {
  const [cell, setCell] = useState<{ item: Item; row: number }>({ item: 'PY', row: 0 });
  const row = ROWS[cell.row];
  const note = row.note?.[cell.item];

  return (
    <div id="calculation-group-diagram" className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5">
      <p className="mb-1 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        Anatomy of a calculation group
      </p>
      <p className="mb-3 text-xs text-fd-muted-foreground">
        A matrix with three measures on the rows and a Time Calc group&apos;s items on the columns. Click a cell to see
        the DAX that actually runs.
      </p>

      <div className="overflow-x-auto rounded-lg border border-fd-border bg-fd-background">
        <table className="w-full text-xs">
          <thead className="bg-fd-secondary/60">
            <tr>
              <th className="px-2 py-2 text-left font-semibold">
                <span className="inline-flex items-center gap-1.5">
                  <Badge n="1" /> Measure
                </span>
              </th>
              {ITEMS.map((i) => (
                <th key={i} className="px-2 py-2 text-right font-mono font-semibold">
                  {i}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r, ri) => (
              <tr key={r.measure} className="border-t border-fd-border">
                <td className="px-2 py-1.5 font-mono font-semibold">{r.measure}</td>
                {ITEMS.map((i) => {
                  const active = cell.row === ri && cell.item === i;
                  const n = r.note?.[i];
                  return (
                    <td key={i} className="p-1 text-right">
                      <button
                        type="button"
                        onClick={() => setCell({ item: i, row: ri })}
                        className={cn(
                          'w-full rounded px-1.5 py-1 text-right font-mono transition-colors',
                          active ? 'bg-fd-primary text-fd-primary-foreground' : 'hover:bg-fd-accent',
                          !active && n === 'warn' && 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
                          !active && n === 'pass' && 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
                        )}
                      >
                        {r.values[i]}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 rounded-lg border border-fd-border bg-fd-background p-3">
        <p className="mb-1.5 flex items-center gap-1.5 text-xs">
          <Badge n="2" />
          <span>
            Item <span className="font-mono font-semibold">{cell.item}</span> with{' '}
            <span className="font-mono font-semibold">{row.measure}</span> in the visual runs:
          </span>
        </p>
        <pre className="overflow-x-auto rounded bg-fd-secondary px-3 py-2 font-mono text-[11px] leading-relaxed whitespace-pre">
          {resolved(cell.item, row.measure)}
        </pre>
        {note === 'warn' && (
          <p className="mt-2 text-xs text-amber-700 dark:text-amber-400">
            A year-over-year change of a percentage: 33.3% against 30.0% is &quot;11.1%&quot;, when readers expect 3.3
            points. Exclude ratio measures from this item, or give them their own.
          </p>
        )}
        {note === 'pass' && (
          <p className="mt-2 text-xs text-emerald-700 dark:text-emerald-400">
            A year-to-date of a margin percentage would mean nothing, so the item hands it back unchanged.
          </p>
        )}
      </div>

      <div className="mt-4 space-y-2 text-xs">
        <div className="flex items-start gap-2">
          <Badge n="1" className="mt-0.5" />
          <p>
            <span className="font-semibold text-sky-600 dark:text-sky-400">3 measures × 4 items = 12 numbers</span> from
            7 objects. With ten measures and five items, it&apos;s 50 numbers from 15, and a new measure gets every item
            for free.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="2" className="mt-0.5" />
          <p>
            <span className="font-semibold text-violet-600 dark:text-violet-400">SELECTEDMEASURE() is a placeholder</span>{' '}
            — each item is written once, and the measure in the visual is dropped into it at query time.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="3" className="mt-0.5" />
          <p>
            <span className="font-semibold text-amber-600 dark:text-amber-400">Every item meets every measure</span> —
            including ones where it makes no sense, like a percentage change of a percentage. Click Margin % × YoY %.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="4" className="mt-0.5" />
          <p>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">ISSELECTEDMEASURE lets a measure opt out</span>{' '}
            — the YTD item checks for Margin % and returns it unchanged. Click Margin % × YTD.
          </p>
        </div>
      </div>
    </div>
  );
}
