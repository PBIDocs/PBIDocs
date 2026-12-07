'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';

// Monthly sales, 2025. Widget is the hovered product; "all" is every product together.
const WIDGET = [70, 75, 80, 78, 85, 90, 88, 92, 95, 98, 100, 99];
const ALL = [150, 160, 175, 170, 180, 190, 185, 195, 205, 210, 220, 215];
const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

type Case = 'works' | 'by-month' | 'unrelated';
const CASES: { id: Case; label: string }[] = [
  { id: 'works', label: 'Working' },
  { id: 'by-month', label: 'Source chart by month' },
  { id: 'unrelated', label: 'Unrelated table' },
];

const BADGE: Record<string, string> = {
  '1': 'bg-sky-500',
  '2': 'bg-emerald-500',
  '3': 'bg-amber-500',
  '4': 'bg-red-500',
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

function Spark({ values, only }: { values: number[]; only?: number }) {
  const W = 220;
  const H = 70;
  const lo = Math.min(...values) * 0.85;
  const hi = Math.max(...values) * 1.03;
  const x = (i: number) => 6 + (i / 11) * (W - 12);
  const y = (v: number) => H - 8 - ((v - lo) / (hi - lo)) * (H - 16);
  if (only !== undefined)
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" aria-hidden>
        <circle cx={x(only)} cy={y(values[only])} r={3.5} className="fill-amber-500" />
        <text x={x(only) + 8} y={y(values[only]) + 4} className="fill-fd-muted-foreground text-[10px]">
          one point
        </text>
      </svg>
    );
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" aria-hidden>
      <path
        d={values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')}
        fill="none"
        className="stroke-sky-500"
        strokeWidth={2}
      />
    </svg>
  );
}

export function TooltipPageDiagram() {
  const [c, setC] = useState<Case>('works');
  const byMonth = c === 'by-month';

  return (
    <div id="tooltip-page-diagram" className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5">
      <p className="mb-1 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        Anatomy of a report page tooltip
      </p>
      <p className="mb-3 text-xs text-fd-muted-foreground">
        A Product Tooltip page with a 12-month trend and a margin card, shown while hovering over Widget. The source page
        has a slicer set to 2025.
      </p>

      <div className="mb-3 inline-flex flex-wrap rounded-2xl border border-fd-border p-1 text-xs">
        {CASES.map((k) => (
          <button
            key={k.id}
            type="button"
            onClick={() => setC(k.id)}
            className={cn(
              'rounded-full px-3 py-1 font-medium transition-colors',
              c === k.id ? 'bg-fd-primary text-fd-primary-foreground' : 'text-fd-muted-foreground hover:text-fd-foreground',
            )}
          >
            {k.label}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        <div className="rounded-lg border border-fd-border bg-fd-background p-3 text-xs">
          <p className="mb-2 flex items-center gap-1.5 font-semibold">
            <Badge n="1" /> {byMonth ? 'Widget sales by month (hovering March)' : 'Sales by Product (hovering Widget)'}
          </p>
          {byMonth ? (
            <div className="flex h-16 items-end gap-1">
              {WIDGET.map((v, i) => (
                <div
                  key={i}
                  className={cn('flex-1 rounded-t', i === 2 ? 'bg-amber-500' : 'bg-fd-muted-foreground/30')}
                  style={{ height: `${(v / 100) * 100}%` }}
                  title={MONTHS[i]}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-1.5">
              {[
                ['Widget', 1050],
                ['Gadget', 640],
                ['Gizmo', 585],
              ].map(([name, v], i) => (
                <div key={name} className="grid grid-cols-[3.5rem_1fr] items-center gap-2">
                  <span>{name}</span>
                  <div className="h-3 rounded bg-fd-secondary">
                    <div
                      className={cn('h-3 rounded', i === 0 ? 'bg-sky-500' : 'bg-fd-muted-foreground/30')}
                      style={{ width: `${((v as number) / 1050) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
          <p className="mt-2 text-[11px] text-fd-muted-foreground">
            Filters passed: {byMonth ? 'Product = Widget, Month = March, Year = 2025' : 'Product = Widget, Year = 2025'}
          </p>
        </div>

        <span className="text-center text-fd-muted-foreground"><span className="sm:hidden">↓</span><span className="hidden sm:inline">→</span></span>

        <div
          className={cn(
            'rounded-lg border-2 bg-fd-background p-3 text-xs shadow-sm',
            c === 'works' ? 'border-emerald-500/60' : c === 'by-month' ? 'border-amber-500/60' : 'border-red-500/60',
          )}
        >
          <p className="mb-1 flex items-center gap-1.5 font-semibold">
            <Badge n={c === 'works' ? '2' : c === 'by-month' ? '3' : '4'} />
            {c === 'unrelated' ? 'Several products' : 'Widget'}
          </p>
          {c === 'works' && <Spark values={WIDGET} />}
          {c === 'by-month' && <Spark values={WIDGET} only={2} />}
          {c === 'unrelated' && <Spark values={ALL} />}
          <p className="flex items-baseline justify-between">
            <span className="text-fd-muted-foreground">Margin</span>
            <span className="font-mono font-bold">{c === 'unrelated' ? '29%' : '32%'}</span>
          </p>
          <p className="mt-1 text-[11px] text-fd-muted-foreground">
            {c === 'works' && "Widget's own trend for 2025."}
            {c === 'by-month' && 'March is filtered, so the 12-month trend has one point.'}
            {c === 'unrelated' && 'The same numbers on every bar: the hover never reaches these visuals.'}
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-2 text-xs">
        <div className="flex items-start gap-2">
          <Badge n="1" className="mt-0.5" />
          <p>
            <span className="font-semibold text-sky-600 dark:text-sky-400">The hovered point is a filter</span> — the
            category under the cursor, plus the source page&apos;s slicers and filters, reach the tooltip page through
            the model&apos;s relationships.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="2" className="mt-0.5" />
          <p>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">Working:</span> hover Widget, and the
            trend and card show Widget in 2025.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="3" className="mt-0.5" />
          <p>
            <span className="font-semibold text-amber-600 dark:text-amber-400">Source chart by month:</span> hovering
            March passes a month filter, and the tooltip&apos;s trend collapses to that month. Use the tooltip on charts
            that aren&apos;t by date, or remove the date filter in the tooltip&apos;s measures.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="4" className="mt-0.5" />
          <p>
            <span className="font-semibold text-red-600 dark:text-red-400">Unrelated table:</span> visuals built on a
            table with no relationship to the hovered field, or measures using{' '}
            <span className="font-mono">ALL ( Product )</span>, show the total for every data point.
          </p>
        </div>
      </div>
    </div>
  );
}
