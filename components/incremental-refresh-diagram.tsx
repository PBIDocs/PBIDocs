'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';

// The policy from the Incremental Refresh page: archive 5 years, refresh the last
// 10 days, optionally Detect data changes. Partitions are simplified to years, one block
// for Jan–Nov, and single days for December. Which days "changed" is made up for the example.

type View = 'first' | 'next' | 'detect';
type CellState = 'loaded' | 'kept' | 'reloaded' | 'skipped' | 'new' | 'left';

const YEARS = ['2021', '2022', '2023', '2024', '2025'];
const DAYS = Array.from({ length: 14 }, (_, i) => 8 + i); // 8–21 Dec
const CHANGED = new Set([14, 19, 21]); // LastModified max moved on these days

function windowFor(view: View) {
  const today = view === 'first' ? 20 : 21;
  return { today, from: today - 10 };
}

function dayState(view: View, d: number): CellState | null {
  const { today, from } = windowFor(view);
  if (d > today) return null;
  if (view === 'first') return 'loaded';
  if (d === today) return 'new';
  if (d < from) return d === from - 1 ? 'left' : 'kept';
  if (view === 'detect') return CHANGED.has(d) ? 'reloaded' : 'skipped';
  return 'reloaded';
}

const STYLE: Record<CellState, string> = {
  loaded: 'border-sky-500/60 bg-sky-500/60 text-white',
  kept: 'border-fd-border bg-fd-secondary text-fd-muted-foreground',
  reloaded: 'border-emerald-500/60 bg-emerald-500/60 text-white',
  skipped: 'border-amber-500/70 bg-amber-500/10 text-amber-700 dark:text-amber-300',
  new: 'border-violet-500/60 bg-violet-500/60 text-white',
  left: 'border-fd-border bg-fd-secondary text-fd-muted-foreground ring-2 ring-fd-foreground/40',
};

const LEGEND: { s: CellState; label: string; views: View[] }[] = [
  { s: 'loaded', label: 'Loaded', views: ['first'] },
  { s: 'kept', label: 'Kept, not touched', views: ['next', 'detect'] },
  { s: 'reloaded', label: 'Reloaded', views: ['next', 'detect'] },
  { s: 'skipped', label: 'Checked, unchanged, skipped', views: ['detect'] },
  { s: 'new', label: 'New day, loaded', views: ['next', 'detect'] },
  { s: 'left', label: 'Just left the window', views: ['next', 'detect'] },
];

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

const VIEWS: { v: View; label: string }[] = [
  { v: 'first', label: '1 · First refresh, 20 Dec' },
  { v: 'next', label: '2 · Next night, 21 Dec' },
  { v: 'detect', label: '3 · With Detect data changes' },
];

export function IncrementalRefreshDiagram() {
  const [view, setView] = useState<View>('first');
  const archived: CellState = view === 'first' ? 'loaded' : 'kept';
  const { today, from } = windowFor(view);
  const reloads = DAYS.filter((d) => {
    const s = dayState(view, d);
    return s === 'reloaded' || s === 'new';
  }).length;
  const changedReloads = DAYS.filter((d) => dayState(view, d) === 'reloaded').length;

  return (
    <div id="incremental-refresh-diagram" className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5">
      <p className="mb-1 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        What each refresh actually loads
      </p>
      <p className="mb-3 text-xs text-fd-muted-foreground">
        Policy: archive 5 years, refresh the last 10 days. Each box is a partition.
      </p>

      <div className="mb-4 flex flex-wrap gap-1 rounded-2xl border border-fd-border p-1 text-xs sm:inline-flex sm:rounded-full">
        {VIEWS.map(({ v, label }) => (
          <button
            key={v}
            type="button"
            aria-pressed={view === v}
            onClick={() => setView(v)}
            className={cn(
              'rounded-full px-3 py-1 font-medium transition-colors',
              view === v ? 'bg-fd-primary text-fd-primary-foreground' : 'text-fd-muted-foreground hover:text-fd-foreground',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="space-y-3 rounded-lg border border-fd-border bg-fd-background p-3">
        <div>
          <p className="mb-1 text-[11px] text-fd-muted-foreground">Archive: years, then Jan–Nov 2026</p>
          <div className="flex flex-wrap gap-1">
            {YEARS.map((y) => (
              <span key={y} className={cn('rounded border px-2 py-1 font-mono text-xs', STYLE[archived])}>
                {y}
              </span>
            ))}
            <span className={cn('rounded border px-2 py-1 font-mono text-xs', STYLE[archived])}>Jan–Nov 2026</span>
          </div>
        </div>
        <div>
          <p className="mb-1 text-[11px] text-fd-muted-foreground">
            December 2026, one partition per day · refresh window{' '}
            <span className="font-mono text-fd-foreground">
              {from}–{today} Dec
            </span>
          </p>
          <div className="grid grid-cols-7 gap-1 sm:grid-cols-14">
            {DAYS.map((d) => {
              const s = dayState(view, d);
              const inWindow = d >= from && d <= today;
              return (
                <span
                  key={d}
                  className={cn(
                    'flex h-9 items-center justify-center rounded border font-mono text-xs',
                    s ? STYLE[s] : 'border-dashed border-fd-border text-fd-muted-foreground/50',
                    inWindow && 'outline-1 outline-offset-1 outline-fd-primary/50 outline-dashed',
                  )}
                  title={s ?? 'not yet'}
                >
                  {d}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px]">
        {LEGEND.filter((l) => l.views.includes(view)).map((l) => (
          <span key={l.s} className="inline-flex items-center gap-1.5">
            <span className={cn('inline-block size-3 rounded border', STYLE[l.s])} />
            {l.label}
          </span>
        ))}
      </div>

      <div className="mt-4 flex items-start gap-2 text-xs">
        {view === 'first' && (
          <>
            <Badge n="1" className="mt-0.5 bg-sky-500" />
            <p>
              <strong>The first refresh loads everything</strong>: five years of history plus the recent days. It&apos;s
              the slowest refresh the model will ever have, so run it manually and watch it.
            </p>
          </>
        )}
        {view === 'next' && (
          <>
            <Badge n="2" className="mt-0.5 bg-emerald-500" />
            <p>
              <strong>The window slides one day.</strong> {reloads} day partitions are loaded; everything older is kept
              as it is. 10 Dec just left the window, so from tonight it&apos;s never reloaded: a late edit to a 10 Dec
              order won&apos;t show up. Make the window cover how far back data can still change.
            </p>
          </>
        )}
        {view === 'detect' && (
          <>
            <Badge n="3" className="mt-0.5 bg-amber-500" />
            <p>
              <strong>Each partition in the window is checked first.</strong> Only the {changedReloads} whose
              LastModified maximum changed are reloaded, plus the new day; the rest are skipped. Rows deleted at the source don&apos;t move that
              maximum, so a hard delete is never noticed.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
