'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';

const COLUMNS = ['Date', 'Region', 'Product', 'Amount', 'Quantity', 'Customer'];

const STEPS = [
  {
    title: 'Framing',
    delta: 'v1',
    model: 'v1',
    loaded: [] as string[],
    text: 'A refresh records which version of each Delta table, which Parquet files, the model reads. No column values are copied, so it takes seconds.',
  },
  {
    title: 'First query',
    delta: 'v1',
    model: 'v1',
    loaded: ['Date', 'Region', 'Amount'],
    text: 'A visual of Amount by Region and Date runs. Only those three columns are transcoded into memory; the rest stay in OneLake until something needs them.',
  },
  {
    title: 'New data written',
    delta: 'v2',
    model: 'v1',
    loaded: ['Date', 'Region', 'Amount'],
    text: "A pipeline appends today's rows: the Delta table is now v2. The model still reads v1, so reports don't show the new rows yet.",
  },
  {
    title: 'Reframed',
    delta: 'v2',
    model: 'v2',
    loaded: ['Date', 'Region', 'Amount'],
    text: "Reframing points the model at v2, automatically by default when the tables change, or as a pipeline's last step. Queries now see the new rows.",
  },
];

export function DirectLakeDiagram() {
  const [step, setStep] = useState(0);
  const s = STEPS[step];
  const behind = s.delta !== s.model;

  return (
    <div id="direct-lake-diagram" className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5">
      <p className="mb-1 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        Anatomy of Direct Lake
      </p>
      <p className="mb-3 text-xs text-fd-muted-foreground">
        A Sales Delta table in a lakehouse and a Direct Lake semantic model on top of it, step by step.
      </p>

      <ol className="mb-3 grid list-none grid-cols-2 gap-1.5 pl-0 sm:grid-cols-4">
        {STEPS.map((t, i) => (
          <li key={t.title}>
            <button
              type="button"
              onClick={() => setStep(i)}
              className={cn(
                'flex w-full items-center gap-1.5 rounded-lg border px-2 py-1.5 text-left text-xs font-medium transition-colors',
                i === step ? 'border-fd-primary bg-fd-primary text-fd-primary-foreground' : 'border-fd-border text-fd-muted-foreground hover:text-fd-foreground',
              )}
            >
              <span className="font-mono">{i + 1}</span> {t.title}
            </button>
          </li>
        ))}
      </ol>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-fd-border bg-fd-background p-3 text-xs">
          <p className="mb-2 font-semibold">OneLake: Sales Delta table</p>
          <div className="flex flex-wrap gap-1.5">
            {['part-001', 'part-002', 'part-003'].map((f) => (
              <span key={f} className="rounded border border-fd-border px-1.5 py-0.5 font-mono text-[10px]">
                {f}.parquet
              </span>
            ))}
            {s.delta === 'v2' && (
              <span className="rounded border border-emerald-500/60 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px]">
                part-004.parquet (new)
              </span>
            )}
          </div>
          <p className="mt-2 font-mono text-[11px] text-fd-muted-foreground">current version: {s.delta}</p>
        </div>

        <div className={cn('rounded-lg border bg-fd-background p-3 text-xs', behind ? 'border-amber-500/60' : 'border-fd-border')}>
          <p className="mb-2 font-semibold">
            Semantic model, framed at <span className="font-mono">{s.model}</span>
            {behind && <span className="ml-1.5 text-amber-700 dark:text-amber-400">— one version behind</span>}
          </p>
          <p className="mb-1 text-[11px] text-fd-muted-foreground">Columns in memory:</p>
          <div className="flex flex-wrap gap-1.5">
            {COLUMNS.map((c) => {
              const on = s.loaded.includes(c);
              return (
                <span
                  key={c}
                  className={cn(
                    'rounded px-1.5 py-0.5 font-mono text-[10px]',
                    on ? 'bg-sky-500/80 text-white' : 'border border-dashed border-fd-border text-fd-muted-foreground',
                  )}
                >
                  {c}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      <p className="mt-3 rounded-lg border border-fd-border bg-fd-background p-3 text-xs">
        <span className="font-semibold">
          {step + 1}. {s.title}:
        </span>{' '}
        {s.text}
      </p>

      <div className="mt-3 rounded-lg border border-dashed border-red-500/50 p-3 text-xs">
        <p className="mb-1 font-semibold text-red-700 dark:text-red-400">When a query can&apos;t use the in-memory path</p>
        <p className="text-fd-muted-foreground">
          A table over the capacity&apos;s guardrails (too many files, row groups, or rows), a SQL view, or security
          enforced on the SQL endpoint.{' '}
          <span className="text-fd-foreground">Direct Lake on SQL endpoints</span> falls back to DirectQuery: the visual
          still answers, just slower, with no error. <span className="text-fd-foreground">Direct Lake on OneLake</span>{' '}
          doesn&apos;t fall back; the query fails.
        </p>
      </div>
    </div>
  );
}
