'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';

const SOURCES = [
  { visual: 'Sales by Product bar chart', field: 'Product[Product]', offered: true },
  { visual: 'Order lines table', field: 'Sales[Product]', offered: false, why: 'a different column, on the fact table' },
  { visual: 'Sales by Category donut', field: 'Product[Category]', offered: false, why: 'a different column' },
];

const BADGE: Record<string, string> = {
  '1': 'bg-sky-500',
  '2': 'bg-emerald-500',
  '3': 'bg-amber-500',
  '4': 'bg-violet-500',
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

function Chip({ children, muted }: { children: React.ReactNode; muted?: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[11px]',
        muted ? 'border-dashed border-fd-border text-fd-muted-foreground line-through' : 'border-fd-primary/50 bg-fd-primary/10',
      )}
    >
      {children}
    </span>
  );
}

export function DrillthroughDiagram() {
  const [keepAll, setKeepAll] = useState(true);

  return (
    <div id="drillthrough-diagram" className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5">
      <p className="mb-1 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        Anatomy of a drillthrough
      </p>
      <p className="mb-3 text-xs text-fd-muted-foreground">
        A Product Details page with <span className="font-mono">Product[Product]</span> in its drillthrough well. The
        summary page has slicers set to 2025 and North.
      </p>

      <div className="rounded-lg border border-fd-border bg-fd-background p-3">
        <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold">
          <Badge n="1" /> Right-click a product: which visuals offer Drill through?
        </p>
        <ol className="list-none space-y-1.5 pl-0">
          {SOURCES.map((s) => (
            <li key={s.visual} className="grid grid-cols-[1fr_auto] items-center gap-2 text-xs sm:grid-cols-[1fr_11rem_auto]">
              <span>{s.visual}</span>
              <span className="hidden font-mono text-[11px] text-fd-muted-foreground sm:inline">{s.field}</span>
              <span
                className={cn(
                  'rounded-full px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap',
                  s.offered
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                    : 'bg-red-500/15 text-red-700 dark:text-red-400',
                )}
                title={s.why}
              >
                {s.offered ? 'Offered' : 'Not offered'}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-3 rounded-lg border border-fd-border bg-fd-background p-3">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold">Right-click Widget → Drill through → Product Details</p>
          <div className="inline-flex rounded-full border border-fd-border p-1 text-xs">
            {[true, false].map((v) => (
              <button
                key={String(v)}
                type="button"
                onClick={() => setKeepAll(v)}
                className={cn(
                  'rounded-full px-3 py-1 font-medium transition-colors',
                  keepAll === v ? 'bg-fd-primary text-fd-primary-foreground' : 'text-fd-muted-foreground hover:text-fd-foreground',
                )}
              >
                Keep all filters {v ? 'on' : 'off'}
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
          <div className="rounded-lg border border-fd-border p-2.5 text-xs">
            <p className="mb-1.5 text-[11px] text-fd-muted-foreground">Summary page, clicked point</p>
            <div className="flex flex-wrap gap-1.5">
              <Chip>Product = Widget</Chip>
              <Chip>Year = 2025</Chip>
              <Chip>Region = North</Chip>
            </div>
          </div>
          <span className="text-center text-fd-muted-foreground"><span className="sm:hidden">↓</span><span className="hidden sm:inline">→</span></span>
          <div className={cn('rounded-lg border p-2.5 text-xs', keepAll ? 'border-emerald-500/50' : 'border-amber-500/50')}>
            <p className="mb-1.5 flex items-center gap-1.5 text-[11px] text-fd-muted-foreground">
              <Badge n={keepAll ? '2' : '3'} /> Product Details receives
            </p>
            <div className="flex flex-wrap gap-1.5">
              <Chip>Product = Widget</Chip>
              <Chip muted={!keepAll}>Year = 2025</Chip>
              <Chip muted={!keepAll}>Region = North</Chip>
            </div>
            <p className="mt-2 text-[11px]">
              {keepAll ? 'Widget, in 2025, in North: the slice they were looking at.' : "Widget's full history, all years and regions."}
            </p>
          </div>
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-xs">
          <Badge n="4" />
          <span>
            Page title: <span className="font-mono font-semibold">Details for Widget</span>
          </span>
        </p>
      </div>

      <div className="mt-4 space-y-2 text-xs">
        <div className="flex items-start gap-2">
          <Badge n="1" className="mt-0.5" />
          <p>
            <span className="font-semibold text-sky-600 dark:text-sky-400">Same column, or no menu</span> — only visuals
            that use the drillthrough field itself offer it. A product name on the fact table, or a different column of
            the same table, doesn&apos;t count.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="2" className="mt-0.5" />
          <p>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">Keep all filters on</span>, the
            default, carries the slicers and the visual&apos;s other fields along with the product.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="3" className="mt-0.5" />
          <p>
            <span className="font-semibold text-amber-600 dark:text-amber-400">Keep all filters off</span> passes only
            the drillthrough field, for a details page meant to show an item&apos;s whole history.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="4" className="mt-0.5" />
          <p>
            <span className="font-semibold text-violet-600 dark:text-violet-400">Say what was clicked</span> — most
            people never open the filter pane, so put{' '}
            <span className="font-mono">SELECTEDVALUE ( Product[Product] )</span> in the title.
          </p>
        </div>
      </div>
    </div>
  );
}
