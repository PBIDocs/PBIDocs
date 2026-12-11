'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';

// Times in minutes after 5:00 AM. The dataflow refresh starts at 6:00; two semantic models
// that load from it refresh at 6:30 and 7:00.
const START = 0; // 5:00
const END = 180; // 8:00
const DF_START = 60; // 6:00
const MODELS = [
  { name: 'Sales model', at: 90 },
  { name: 'Finance model', at: 120 },
];

const clock = (m: number) => {
  const total = 5 * 60 + m;
  const h = Math.floor(total / 60);
  const mm = String(total % 60).padStart(2, '0');
  return `${h}:${mm}`;
};
const pct = (m: number) => `${((m - START) / (END - START)) * 100}%`;

const BADGE: Record<string, string> = {
  '1': 'bg-sky-500',
  '2': 'bg-red-500',
  '3': 'bg-emerald-500',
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

export function DataflowRefreshDiagram() {
  const [duration, setDuration] = useState(40);
  const dfEnd = DF_START + duration;

  return (
    <div id="dataflow-refresh-diagram" className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5">
      <p className="mb-1 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        Anatomy of a refresh race
      </p>
      <p className="mb-3 text-xs text-fd-muted-foreground">
        One dataflow cleans the sales data; two semantic models load from it, each on its own schedule. Drag to change how
        long the dataflow&apos;s refresh takes.
      </p>

      <label className="mb-4 flex flex-wrap items-center gap-3 text-xs">
        <span className="font-semibold">Dataflow refresh takes</span>
        <input
          type="range"
          min={15}
          max={75}
          step={5}
          value={duration}
          onChange={(e) => setDuration(Number(e.target.value))}
          className="w-40"
        />
        <span className="font-mono">
          {duration} min, finishing at {clock(dfEnd)}
        </span>
      </label>

      <div className="rounded-lg border border-fd-border bg-fd-background p-3">
        <div className="relative mb-1 h-4 text-[10px] text-fd-muted-foreground">
          {[0, 60, 120, 180].map((m) => (
            <span key={m} className={cn('absolute', m === START ? '' : m === END ? '-translate-x-full' : '-translate-x-1/2')} style={{ left: pct(m) }}>
              {clock(m)}
            </span>
          ))}
        </div>

        <div className="space-y-3">
          <div>
            <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold">
              <Badge n="1" /> Dataflow: Clean Sales
            </p>
            <div className="relative h-5 rounded bg-fd-secondary">
              <div
                className="absolute inset-y-0 rounded bg-sky-500/80"
                style={{ left: pct(DF_START), width: `calc(${pct(dfEnd)} - ${pct(DF_START)})` }}
              />
              <span className="absolute top-0.5 text-[10px] font-semibold text-white" style={{ left: `calc(${pct(DF_START)} + 4px)` }}>
                refreshing
              </span>
            </div>
          </div>

          {MODELS.map((m) => {
            const fresh = m.at >= dfEnd;
            return (
              <div key={m.name}>
                <p className="mb-1 flex flex-wrap items-center gap-1.5 text-xs">
                  <Badge n={fresh ? '3' : '2'} />
                  <span className="font-semibold">{m.name}</span>
                  <span className="text-fd-muted-foreground">refreshes at {clock(m.at)}</span>
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-[10px] font-semibold',
                      fresh
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                        : 'bg-red-500/15 text-red-700 dark:text-red-400',
                    )}
                  >
                    {fresh ? "today's data" : "yesterday's data"}
                  </span>
                </p>
                <div className="relative h-5 rounded bg-fd-secondary">
                  <div
                    className={cn('absolute inset-y-0 w-1.5 rounded', fresh ? 'bg-emerald-500' : 'bg-red-500')}
                    style={{ left: pct(m.at) }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 space-y-2 text-xs">
        <div className="flex items-start gap-2">
          <Badge n="1" className="mt-0.5" />
          <p>
            <span className="font-semibold text-sky-600 dark:text-sky-400">The dataflow refreshes on its own schedule</span>{' '}
            — the models that load from it don&apos;t wait for it, and nothing tells them it&apos;s still running.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="2" className="mt-0.5" />
          <p>
            <span className="font-semibold text-red-600 dark:text-red-400">Starting too early loads the last output</span>{' '}
            — a model that refreshes while the dataflow is still running gets the tables from its previous refresh. The
            refresh succeeds, so nobody notices the numbers are a day old.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="3" className="mt-0.5" />
          <p>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">Leave a buffer, and watch it</span> — a
            refresh that takes 25 minutes today can take 45 after a month of growth. Schedule models well after the
            dataflow&apos;s usual finish, and check the dataflow&apos;s refresh history when it slows down.
          </p>
        </div>
      </div>
    </div>
  );
}
