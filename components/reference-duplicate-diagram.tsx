import { cn } from '@/lib/cn';

const BADGE: Record<string, string> = {
  '1': 'bg-amber-500',
  '2': 'bg-emerald-500',
  '3': 'bg-slate-500',
  '4': 'bg-sky-500',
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

function Query({
  name,
  steps,
  note,
  italic,
  tone,
}: {
  name: string;
  steps: { text: string; kind?: 'fix' | 'bug' | 'ref' }[];
  note?: string;
  italic?: boolean;
  tone?: 'ok' | 'bad';
}) {
  return (
    <div
      className={cn(
        'rounded-lg border bg-fd-background p-2.5',
        tone === 'bad' ? 'border-red-500/50' : tone === 'ok' ? 'border-emerald-500/50' : 'border-fd-border',
      )}
    >
      <p className={cn('mb-1.5 font-mono text-xs font-semibold', italic && 'italic text-fd-muted-foreground')}>{name}</p>
      <ol className="list-none space-y-1 pl-0">
        {steps.map((s) => (
          <li
            key={s.text}
            className={cn(
              'rounded px-1.5 py-0.5 font-mono text-[11px]',
              s.kind === 'fix' && 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
              s.kind === 'bug' && 'bg-red-500/15 text-red-700 dark:text-red-400',
              s.kind === 'ref' && 'bg-sky-500/15 text-sky-700 dark:text-sky-400',
              !s.kind && 'bg-fd-secondary text-fd-muted-foreground',
            )}
          >
            {s.text}
          </li>
        ))}
      </ol>
      {note && <p className="mt-1.5 text-[10px] text-fd-muted-foreground">{note}</p>}
    </div>
  );
}

export function ReferenceDuplicateDiagram() {
  return (
    <div id="reference-duplicate-diagram" className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5">
      <p className="mb-1 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        Anatomy of Duplicate and Reference
      </p>
      <p className="mb-4 text-xs text-fd-muted-foreground">
        The same fix, a date column that was loaded as text, made in the original query after the new queries were
        created.
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <p className="flex items-center gap-1.5 text-xs font-semibold">
            <Badge n="1" /> Duplicate
          </p>
          <Query
            name="Sales 2026"
            steps={[{ text: 'Source' }, { text: 'Promoted Headers' }, { text: 'Changed Type: Date → date', kind: 'fix' }]}
            note="Fixed here, after duplicating."
            tone="ok"
          />
          <p className="text-center text-xs text-fd-muted-foreground">copied once, then independent ↓</p>
          <Query
            name="Sales 2025"
            steps={[{ text: 'Source (2025 file)' }, { text: 'Promoted Headers' }, { text: 'Date still text', kind: 'bug' }]}
            note="Every step was copied at the time. The later fix never arrives."
            tone="bad"
          />
        </div>

        <div className="flex flex-col gap-2">
          <p className="flex items-center gap-1.5 text-xs font-semibold">
            <Badge n="2" /> Reference
          </p>
          <Query
            name="Sales Raw"
            steps={[{ text: 'Source' }, { text: 'Promoted Headers' }, { text: 'Changed Type: Date → date', kind: 'fix' }]}
            note="Enable load off: a staging query, shown in italics."
            italic
            tone="ok"
          />
          <p className="text-center text-xs text-fd-muted-foreground">each starts from its output ↓ ↓</p>
          <div className="grid grid-cols-2 gap-2">
            <Query
              name="Product"
              steps={[{ text: 'Source = #"Sales Raw"', kind: 'ref' }, { text: 'Kept product columns' }, { text: 'Distinct ProductID' }]}
              tone="ok"
            />
            <Query
              name="Sales"
              steps={[{ text: 'Source = #"Sales Raw"', kind: 'ref' }, { text: 'Removed name, category' }]}
              tone="ok"
            />
          </div>
          <p className="text-[10px] text-fd-muted-foreground">Both get the date fix on the next refresh.</p>
        </div>
      </div>

      <div className="mt-4 space-y-2 text-xs">
        <div className="flex items-start gap-2">
          <Badge n="1" className="mt-0.5" />
          <p>
            <span className="font-semibold text-amber-600 dark:text-amber-400">Duplicate copies the steps</span> — right
            for a starting point you&apos;ll change on its own, like last year&apos;s file. Wrong for anything that
            should follow the original: the copy keeps every bug the original had on the day it was made.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="2" className="mt-0.5" />
          <p>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">Reference starts from the output</span>{' '}
            — its first step is the original query itself, so cleanup done once in the staging query reaches every table
            built on it.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="3" className="mt-0.5" />
          <p>
            <span className="font-semibold">Enable load off</span> keeps the staging query out of the model. It still
            runs, as part of the queries that reference it.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="4" className="mt-0.5" />
          <p>
            <span className="font-semibold text-sky-600 dark:text-sky-400">Reference doesn&apos;t mean run once</span> —
            on refresh, <span className="font-mono">Product</span> and <span className="font-mono">Sales</span> can each
            evaluate <span className="font-mono">Sales Raw</span> again, so the source may be read twice. Fine for a
            file or a folding database; worth watching for a slow API.
          </p>
        </div>
      </div>
    </div>
  );
}
