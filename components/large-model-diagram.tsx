'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';

// One model's life on a capacity, drawn to scale. The 25 GB capacity and 12 GB model match
// the example in Microsoft's large semantic model documentation (a model about half the
// capacity's size may run out of memory during a full refresh). The other sizes are
// illustrative. Limits: 10 GB Desktop upload; default size limit 1 GB; large format grows
// up to the capacity size.

const CAPACITY = 25;
const DEFAULT_LIMIT = 1;
const UPLOAD_LIMIT = 10;
const PUBLISHED = 0.8;
const FULL = 12;
const NEW_PARTITION = 1;

const pct = (gb: number) => `${(gb / CAPACITY) * 100}%`;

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

interface Segment {
  gb: number;
  className: string;
}

function Row({
  n,
  badge,
  label,
  segments,
  markers = [],
  status,
  tone,
}: {
  n: string;
  badge: string;
  label: string;
  segments: Segment[];
  markers?: { gb: number; label: string }[];
  status: string;
  tone: 'ok' | 'warn' | 'bad' | 'off';
}) {
  return (
    <div className={cn('py-2', tone === 'off' && 'opacity-45')}>
      <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-2">
          <Badge n={n} className={badge} />
          <span className="font-medium">{label}</span>
        </span>
        <span
          className={cn(
            'rounded px-1.5 py-0.5 text-[11px] font-semibold',
            tone === 'ok' && 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
            tone === 'warn' && 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
            tone === 'bad' && 'bg-red-500/15 text-red-700 dark:text-red-300',
            tone === 'off' && 'text-fd-muted-foreground',
          )}
        >
          {status}
        </span>
      </div>
      <div className="relative h-5 rounded bg-fd-secondary">
        <div className="flex h-5 overflow-hidden rounded">
          {segments.map((s, i) => (
            <div
              key={i}
              className={cn('h-5 border-r border-fd-background last:border-r-0', s.className)}
              style={{ width: pct(Math.max(s.gb, 0.25)) }}
            />
          ))}
        </div>
        {markers.map((m) => (
          <div key={m.label} className="absolute top-[-3px] bottom-[-3px] border-l-2 border-dashed border-fd-foreground/60" style={{ left: pct(m.gb) }}>
            <span
              className={cn(
                'absolute top-full mt-0.5 text-[10px] whitespace-nowrap text-fd-muted-foreground',
                m.gb > CAPACITY * 0.85 ? 'right-0' : m.gb < CAPACITY * 0.15 ? 'left-0' : '-translate-x-1/2',
              )}
            >
              {m.label}
            </span>
          </div>
        ))}
      </div>
      {markers.length > 0 && <div className="h-4" />}
    </div>
  );
}

export function LargeModelDiagram() {
  const [large, setLarge] = useState(true);

  return (
    <div id="large-model-diagram" className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5">
      <p className="mb-1 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        One model on a 25 GB capacity, drawn to scale
      </p>
      <p className="mb-3 text-xs text-fd-muted-foreground">
        Publish a small file, let the service load five years of history, then refresh. Sizes are illustrative; the
        25 GB capacity and 12 GB model are Microsoft&apos;s own example.
      </p>

      <div className="mb-3 inline-flex rounded-full border border-fd-border p-1 text-xs">
        {(['Default format', 'Large format'] as const).map((label, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={large === (i === 1)}
            onClick={() => setLarge(i === 1)}
            className={cn(
              'rounded-full px-3 py-1 font-medium transition-colors',
              large === (i === 1) ? 'bg-fd-primary text-fd-primary-foreground' : 'text-fd-muted-foreground hover:text-fd-foreground',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="rounded-lg border border-fd-border bg-fd-background px-3 py-1">
        <Row
          n="1"
          badge="bg-sky-500"
          label={`Publish from Desktop: ${PUBLISHED} GB`}
          segments={[{ gb: PUBLISHED, className: 'bg-sky-500/70' }]}
          markers={[{ gb: UPLOAD_LIMIT, label: '10 GB upload limit' }]}
          status="Under the upload limit"
          tone="ok"
        />
        {large ? (
          <Row
            n="2"
            badge="bg-emerald-500"
            label={`First refresh loads the history: ${FULL} GB`}
            segments={[{ gb: FULL, className: 'bg-emerald-500/70' }]}
            markers={[{ gb: UPLOAD_LIMIT, label: '10 GB' }]}
            status="Grows past 10 GB in the service"
            tone="ok"
          />
        ) : (
          <Row
            n="2"
            badge="bg-red-500"
            label={`First refresh loads the history: needs ${FULL} GB`}
            segments={[
              { gb: DEFAULT_LIMIT, className: 'bg-red-500/70' },
              { gb: FULL - DEFAULT_LIMIT, className: 'bg-red-500/15' },
            ]}
            markers={[{ gb: DEFAULT_LIMIT, label: 'default limit' }]}
            status="Stops at the default limit"
            tone="bad"
          />
        )}
        <Row
          n="3"
          badge="bg-amber-500"
          label={`Full refresh: old copy + new copy = ${FULL * 2} GB`}
          segments={[
            { gb: FULL, className: 'bg-emerald-500/70' },
            { gb: FULL, className: 'bg-amber-500/70' },
          ]}
          markers={[{ gb: CAPACITY - 0.05, label: '25 GB capacity' }]}
          status={large ? 'May run out of memory' : 'Never got this far'}
          tone={large ? 'warn' : 'off'}
        />
        <Row
          n="4"
          badge="bg-violet-500"
          label={`Refresh only the newest partition: ${FULL + NEW_PARTITION} GB`}
          segments={[
            { gb: FULL, className: 'bg-emerald-500/70' },
            { gb: NEW_PARTITION, className: 'bg-violet-500/70' },
          ]}
          status={large ? 'Plenty of room' : 'Never got this far'}
          tone={large ? 'ok' : 'off'}
        />
      </div>

      <div className="mt-4 space-y-2 text-xs">
        <div className="flex items-start gap-2">
          <Badge n="1" className="mt-0.5 bg-sky-500" />
          <p>
            The <strong>10 GB upload limit</strong> applies to the file you publish, with or without the large format.
            Keep the file small, for example with incremental refresh&apos;s RangeStart and RangeEnd filtering Desktop
            down to a few days.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="2" className={cn('mt-0.5', large ? 'bg-emerald-500' : 'bg-red-500')} />
          <p>
            {large ? (
              <>
                With the <strong>large format</strong>, the model grows on refresh up to the capacity size, or the
                maximum the capacity admin sets.
              </>
            ) : (
              <>
                Without it, the model can&apos;t grow past the <strong>default size limit</strong>, so loading the
                history fails. Switch to <strong>Large format</strong> above.
              </>
            )}
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="3" className="mt-0.5 bg-amber-500" />
          <p>
            A model about <strong>half the capacity&apos;s size</strong> may not fit during a full refresh: the copy
            readers are using stays in memory while the new one loads.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="4" className="mt-0.5 bg-violet-500" />
          <p>
            Refreshing <strong>one partition</strong> (incremental refresh, or a partition refresh through the XMLA
            endpoint) loads only the part that changed, so it needs far less room than reloading everything.
          </p>
        </div>
      </div>
    </div>
  );
}
