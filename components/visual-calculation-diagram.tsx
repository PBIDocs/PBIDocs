'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';

// The Visual Calculations page's example: Sales by month, first half of 2026.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
const SALES = [100, 120, 90, 150, 130, 160];

type Fn = 'RUNNINGSUM' | 'PREVIOUS' | 'MOVINGAVERAGE' | 'COLLAPSEALL';
const FNS: { id: Fn; formula: string }[] = [
  { id: 'RUNNINGSUM', formula: 'RUNNINGSUM ( [Sales] )' },
  { id: 'PREVIOUS', formula: '[Sales] - PREVIOUS ( [Sales] )' },
  { id: 'MOVINGAVERAGE', formula: 'MOVINGAVERAGE ( [Sales], 3 )' },
  { id: 'COLLAPSEALL', formula: 'DIVIDE ( [Sales], COLLAPSEALL ( [Sales], ROWS ) )' },
];

const fmt = (v: number) => (Number.isInteger(v) ? v.toLocaleString('en-US') : v.toFixed(1));

function compute(fn: Fn, rows: number[], i: number): { value: string; uses: number[]; total?: boolean; working: string } {
  const v = rows[i];
  if (fn === 'RUNNINGSUM') {
    const uses = rows.slice(0, i + 1);
    const s = uses.reduce((a, x) => a + x, 0);
    return { value: fmt(s), uses: uses.map((_, k) => k), working: `${uses.join(' + ')} = ${fmt(s)}` };
  }
  if (fn === 'PREVIOUS') {
    if (i === 0) return { value: '(blank)', uses: [0], working: 'No row above the first: PREVIOUS is blank.' };
    return { value: fmt(v - rows[i - 1]), uses: [i - 1, i], working: `${v} − ${rows[i - 1]} = ${fmt(v - rows[i - 1])}` };
  }
  if (fn === 'MOVINGAVERAGE') {
    const from = Math.max(0, i - 2);
    const win = rows.slice(from, i + 1);
    const avg = win.reduce((a, x) => a + x, 0) / win.length;
    return {
      value: fmt(avg),
      uses: win.map((_, k) => from + k),
      working: `(${win.join(' + ')}) / ${win.length} = ${fmt(avg)}${win.length < 3 ? '  (fewer than 3 rows so far)' : ''}`,
    };
  }
  const total = rows.reduce((a, x) => a + x, 0);
  return { value: `${((v / total) * 100).toFixed(1)}%`, uses: [i], total: true, working: `${v} / ${total} = ${((v / total) * 100).toFixed(1)}%` };
}

const BADGE: Record<string, string> = {
  '1': 'bg-sky-500',
  '2': 'bg-violet-500',
  '3': 'bg-amber-500',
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

export function VisualCalculationDiagram() {
  const [fn, setFn] = useState<Fn>('MOVINGAVERAGE');
  const [row, setRow] = useState(3);
  const [filtered, setFiltered] = useState(false);

  const start = filtered ? 3 : 0;
  const months = MONTHS.slice(start);
  const rows = SALES.slice(start);
  const r = Math.min(Math.max(row - start, 0), rows.length - 1);
  const res = compute(fn, rows, r);
  const total = rows.reduce((a, x) => a + x, 0);
  const formula = FNS.find((f) => f.id === fn)!.formula;

  return (
    <div id="visual-calculation-diagram" className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5">
      <p className="mb-1 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        Anatomy of a visual calculation
      </p>
      <p className="mb-3 text-xs text-fd-muted-foreground">
        The visual matrix: the rows the visual shows, after aggregation. Pick a function, then click a month to see which
        rows it reads.
      </p>

      <div className="mb-3 flex flex-wrap gap-1.5">
        {FNS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFn(f.id)}
            className={cn(
              'rounded-full border px-3 py-1 font-mono text-[11px] font-medium transition-colors',
              fn === f.id ? 'border-fd-primary bg-fd-primary text-fd-primary-foreground' : 'border-fd-border text-fd-muted-foreground hover:text-fd-foreground',
            )}
          >
            {f.id}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-[minmax(0,15rem)_1fr]">
        <div className="rounded-lg border border-fd-border bg-fd-background p-2">
          <div className="grid grid-cols-[1fr_4rem] px-2 pb-1 text-[11px] font-semibold text-fd-muted-foreground">
            <span>Month</span>
            <span className="text-right">Sales</span>
          </div>
          <ol className="list-none space-y-0.5 pl-0">
            {months.map((m, i) => {
              const used = res.uses.includes(i);
              const current = i === r;
              return (
                <li key={m}>
                  <button
                    type="button"
                    onClick={() => setRow(i + start)}
                    className={cn(
                      'grid w-full grid-cols-[1fr_4rem] rounded px-2 py-1 text-left text-xs transition-colors',
                      current ? 'bg-fd-primary text-fd-primary-foreground' : used ? 'bg-sky-500/20' : 'hover:bg-fd-accent',
                    )}
                  >
                    <span>{m}</span>
                    <span className="text-right font-mono">{rows[i]}</span>
                  </button>
                </li>
              );
            })}
          </ol>
          <div
            className={cn(
              'mt-1 grid grid-cols-[1fr_4rem] rounded border-t border-fd-border px-2 py-1 text-xs font-semibold',
              res.total && 'bg-amber-500/20',
            )}
          >
            <span>Total</span>
            <span className="text-right font-mono">{total}</span>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="rounded-lg border border-fd-border bg-fd-background p-3">
            <p className="mb-1 flex items-center gap-1.5 text-xs">
              <Badge n="1" />
              <span className="font-mono">{formula}</span>
            </p>
            <p className="text-xs text-fd-muted-foreground">
              On <span className="font-semibold text-fd-foreground">{months[r]}</span>:{' '}
              <span className="font-mono">{res.working}</span>
            </p>
            <p className="mt-1 font-mono text-2xl font-bold">{res.value}</p>
          </div>

          <div className="rounded-lg border border-fd-border bg-fd-background p-3 text-xs">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={filtered} onChange={(e) => setFiltered(e.target.checked)} className="size-4" />
              <Badge n="3" />
              Filter the visual to Apr–Jun
            </label>
            <p className="mt-2 text-fd-muted-foreground">
              Running total on Jun:{' '}
              <span className="font-mono text-fd-foreground">
                visual calculation {filtered ? '440' : '750'} · running total measure 750
              </span>
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-2 text-xs">
        <div className="flex items-start gap-2">
          <Badge n="1" className="mt-0.5" />
          <p>
            <span className="font-semibold text-sky-600 dark:text-sky-400">It works on the visual&apos;s grid</span> — the
            highlighted rows are what the function reads: the rows above, the row before, a window of three, or the total.
            No filters or relationships to think about.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="2" className="mt-0.5" />
          <p>
            <span className="font-semibold text-violet-600 dark:text-violet-400">Edges behave on their own terms</span> —
            PREVIOUS on the first row is blank, and a 3-month moving average on February averages only two months.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="3" className="mt-0.5" />
          <p>
            <span className="font-semibold text-amber-600 dark:text-amber-400">Only what the visual shows exists</span> —
            filter to April–June and the running sum starts at April (150, 280, 440). A running total measure built with{' '}
            <span className="font-mono">ALL</span> over the dates still includes January to March: 460, 590, 750.
          </p>
        </div>
      </div>
    </div>
  );
}
