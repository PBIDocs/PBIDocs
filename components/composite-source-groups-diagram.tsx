'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';

// Sales by region from SQL Server (DirectQuery) next to a budget imported from Excel. The budget
// has a Head Office line whose region isn't in DimRegion.
const REGIONS = [
  { region: 'North', sales: 380, budget: 400 },
  { region: 'South', sales: 360, budget: 350 },
  { region: 'West', sales: 210, budget: 200 },
];
const UNMATCHED = { label: 'Head Office', budget: 50 };

const BADGE: Record<string, string> = {
  '1': 'bg-sky-500',
  '2': 'bg-amber-500',
  '3': 'bg-violet-500',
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

function Table({ name, mode }: { name: string; mode: string }) {
  return (
    <div className="rounded border border-fd-border bg-fd-background px-2 py-1.5">
      <p className="font-mono text-xs font-semibold">{name}</p>
      <p className="text-[10px] text-fd-muted-foreground">{mode}</p>
    </div>
  );
}

export function CompositeSourceGroupsDiagram() {
  const [regular, setRegular] = useState(false);

  return (
    <div id="composite-source-groups-diagram" className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5">
      <p className="mb-1 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        Anatomy of a multi-source composite model
      </p>
      <p className="mb-3 text-xs text-fd-muted-foreground">
        Sales from SQL Server in DirectQuery, and a budget imported from a Finance spreadsheet, side by side in one
        visual.
      </p>

      <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        <div className="rounded-lg border border-sky-500/50 p-2.5">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-sky-400">
            <Badge n="1" /> Source group: SQL Server
          </p>
          <div className="space-y-1.5">
            <Table name="DimRegion" mode="DirectQuery" />
            <p className="text-center text-[10px] text-fd-muted-foreground">│ regular relationship</p>
            <Table name="FactSales" mode="DirectQuery" />
          </div>
        </div>

        <div className="flex flex-col items-center gap-1 text-[10px] text-amber-700 sm:px-1 dark:text-amber-400">
          <Badge n="2" />
          <span className="hidden font-mono sm:inline">- - - - -</span>
          <span className="font-mono sm:hidden">┆</span>
          <span className="text-center">limited</span>
        </div>

        <div className="rounded-lg border border-emerald-500/50 p-2.5">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            <Badge n="1" /> Source group: Import cache
          </p>
          <Table name="Budget" mode="Import, from Excel · Region column" />
        </div>
      </div>

      <div className="mt-3 rounded-lg border border-fd-border bg-fd-background p-3">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold">Visual: Sales and Budget by DimRegion[Region]</p>
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={regular} onChange={(e) => setRegular(e.target.checked)} className="size-4" />
            Compare: what a regular relationship would show
          </label>
        </div>
        <table className="w-full text-xs">
          <thead className="text-left text-[11px] text-fd-muted-foreground">
            <tr>
              <th className="py-1 font-semibold">Region</th>
              <th className="py-1 text-right font-semibold">Sales</th>
              <th className="py-1 text-right font-semibold">Budget</th>
            </tr>
          </thead>
          <tbody className="font-mono">
            {REGIONS.map((r) => (
              <tr key={r.region} className="border-t border-fd-border">
                <td className="py-1 font-sans">{r.region}</td>
                <td className="py-1 text-right">{r.sales}</td>
                <td className="py-1 text-right">{r.budget}</td>
              </tr>
            ))}
            {regular && (
              <tr className="border-t border-fd-border bg-emerald-500/10">
                <td className="py-1 font-sans">(Blank)</td>
                <td className="py-1 text-right text-fd-muted-foreground"></td>
                <td className="py-1 text-right">{UNMATCHED.budget}</td>
              </tr>
            )}
          </tbody>
        </table>
        <p className={cn('mt-2 text-[11px]', regular ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400')}>
          {regular
            ? `A regular relationship adds a blank row for the ${UNMATCHED.label} line's ${UNMATCHED.budget}, so it's visible.`
            : `The ${UNMATCHED.label} line's ${UNMATCHED.budget} of budget has no matching region. Across a limited relationship, it appears on no row at all.`}
        </p>
      </div>

      <div className="mt-4 space-y-2 text-xs">
        <div className="flex items-start gap-2">
          <Badge n="1" className="mt-0.5" />
          <p>
            <span className="font-semibold text-sky-600 dark:text-sky-400">Each source is a source group</span> — every
            DirectQuery source is one, and all imported data together is another. Relationships inside a group are regular.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="2" className="mt-0.5" />
          <p>
            <span className="font-semibold text-amber-600 dark:text-amber-400">Across groups, a relationship is limited</span>{' '}
            — shown as a broken line in Model view. Tables are joined like an inner join, so values with no match drop
            out instead of landing on a blank row.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="3" className="mt-0.5" />
          <p>
            <span className="font-semibold text-violet-600 dark:text-violet-400">RELATED can&apos;t cross it</span> — a
            calculated column on Budget can&apos;t fetch a DimRegion attribute through a limited relationship. Bring the
            attribute into Budget in Power Query instead.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="4" className="mt-0.5" />
          <p>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">One visual, two queries</span> —
            SQL Server answers for sales, the import cache answers for budget, and Power BI combines the results. Every
            visual that spans both groups pays for that merge.
          </p>
        </div>
      </div>
    </div>
  );
}
