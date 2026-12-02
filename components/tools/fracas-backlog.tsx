'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Check, Copy } from 'lucide-react';
import { cn } from '@/lib/cn';
import { highlightCode } from '@/lib/highlight-code';
import {
  DEFAULT_REPORTS_TEXT,
  STATUS_DATE,
  analyzeBacklog,
  generateFracasDax,
  parseIsoDate,
  parseReports,
} from '@/lib/fracas';

const inputClass =
  'w-full rounded-lg border border-fd-border bg-fd-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-fd-ring';

const fmtDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

function Tile({ label, value, note, className }: { label: string; value: string; note: string; className?: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-fd-border p-3">
      <p className="text-xs font-semibold tracking-wide text-fd-muted-foreground">{label}</p>
      <p className={cn('font-mono text-2xl font-bold', className)}>{value}</p>
      <p className="text-xs text-fd-muted-foreground">{note}</p>
    </div>
  );
}

const W = 640;
const H = 240;
const PAD = { l: 36, r: 12, t: 14, b: 30 };

function BacklogChart({ months }: { months: ReturnType<typeof analyzeBacklog>['months'] }) {
  const peak = Math.max(1, ...months.flatMap((m) => [m.opened, m.closed, m.open]));
  const step = peak <= 6 ? 1 : peak <= 12 ? 2 : peak <= 30 ? 5 : Math.ceil(peak / 50) * 10;
  const yMax = Math.ceil(peak / step) * step;
  const ticks = Array.from({ length: yMax / step + 1 }, (_, i) => i * step);
  const slot = (W - PAD.l - PAD.r) / months.length;
  const cx = (i: number) => PAD.l + slot * (i + 0.5);
  const y = (v: number) => H - PAD.b - (v / yMax) * (H - PAD.t - PAD.b);
  const bar = Math.min(14, slot / 3);
  const every = Math.ceil(months.length / 12);
  const r1 = (v: number) => Math.round(v * 10) / 10;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Failure reports opened and closed each month, with the number open at month end">
      {ticks.map((v) => (
        <g key={v}>
          <line x1={PAD.l} x2={W - PAD.r} y1={r1(y(v))} y2={r1(y(v))} className="stroke-fd-border" />
          <text x={PAD.l - 6} y={r1(y(v) + 4)} textAnchor="end" className="fill-fd-muted-foreground text-[12px]">
            {v}
          </text>
        </g>
      ))}
      {months.map((m, i) => (
        <g key={m.end}>
          <rect x={r1(cx(i) - bar - 1)} y={r1(y(m.opened))} width={r1(bar)} height={r1(y(0) - y(m.opened))} rx={2} className="fill-sky-500/70" />
          <rect x={r1(cx(i) + 1)} y={r1(y(m.closed))} width={r1(bar)} height={r1(y(0) - y(m.closed))} rx={2} className="fill-emerald-500/70" />
          {(i % every === 0 || i === months.length - 1) && (
            <text x={r1(cx(i))} y={H - PAD.b + 18} textAnchor="middle" className="fill-fd-muted-foreground text-[11px]">
              {m.label}
            </text>
          )}
        </g>
      ))}
      <path
        d={months.map((m, i) => `${i ? 'L' : 'M'}${r1(cx(i))},${r1(y(m.open))}`).join(' ')}
        fill="none"
        className="stroke-amber-500"
        strokeWidth={2.5}
      />
      {months.map((m, i) => (
        <circle key={m.end} cx={r1(cx(i))} cy={r1(y(m.open))} r={3.5} className="fill-amber-500 stroke-fd-background" strokeWidth={1.5} />
      ))}
    </svg>
  );
}

export function FracasBacklog() {
  const [text, setText] = useState(DEFAULT_REPORTS_TEXT);
  const [statusText, setStatusText] = useState(STATUS_DATE);
  const [relevantOnly, setRelevantOnly] = useState(false);
  const [copied, setCopied] = useState(false);

  const parsed = useMemo(() => parseReports(text), [text]);
  const statusDate = parseIsoDate(statusText) ?? STATUS_DATE;
  const a = useMemo(() => analyzeBacklog(parsed.reports, statusDate, relevantOnly), [parsed.reports, statusDate, relevantOnly]);
  const dax = generateFracasDax(relevantOnly);
  const over90 = a.aging[a.aging.length - 1].count;
  const maxAging = Math.max(1, ...a.aging.map((b) => b.count));
  const day = (n: number | null) => (n === null ? '—' : `${Math.round(n)}`);
  const notes = [...parsed.errors];
  if (parseIsoDate(statusText) === null) notes.push(`"${statusText}" isn't a date, so the status date is ${STATUS_DATE}.`);
  const later = parsed.reports.filter((r) => r.opened > statusDate).length;
  if (later) notes.push(`${later} report${later === 1 ? ' opens' : 's open'} after the status date and ${later === 1 ? 'is' : 'are'} left out.`);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-5 rounded-xl border border-fd-border p-5">
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Failure reports
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={9}
            spellCheck={false}
            className={cn(inputClass, 'resize-y font-mono text-xs')}
          />
          <span className="text-xs font-normal text-fd-muted-foreground">
            One report per line: ID, opened date, closed date (blank while open), and optionally a classification
            (Relevant or Non-relevant) and a description. Comma or tab separated, so a copy from Excel works.
          </span>
        </label>
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Status date
            <input type="text" value={statusText} onChange={(e) => setStatusText(e.target.value)} className={cn(inputClass, 'w-40 font-mono')} />
          </label>
          <label className="flex items-center gap-2 pb-2 text-sm">
            <input type="checkbox" checked={relevantOnly} onChange={(e) => setRelevantOnly(e.target.checked)} className="size-4" />
            Relevant reports only
            <span className="text-xs text-fd-muted-foreground">(for corrective action metrics)</span>
          </label>
        </div>
        {notes.length > 0 && (
          <ul className="flex flex-col gap-1 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300">
            {notes.slice(0, 5).map((e) => (
              <li key={e}>{e}</li>
            ))}
            {notes.length > 5 && <li>…and {notes.length - 5} more.</li>}
          </ul>
        )}
        <p className="text-xs text-fd-muted-foreground">
          Pre-filled with the failure reports from the{' '}
          <Link href="/docs/dax-patterns/fracas" className="text-fd-primary hover:underline">
            FRACAS pattern
          </Link>
          .
        </p>
      </div>

      {a.total > 0 ? (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Tile label="Open now" value={String(a.open.length)} note={`Of ${a.total} reports, as of ${fmtDate(statusDate)}.`} />
            <Tile
              label="Over 90 days"
              value={String(over90)}
              className={over90 > 0 ? 'text-red-700 dark:text-red-400' : undefined}
              note={a.open[0] ? `Oldest: ${a.open[0].id}, open ${a.open[0].age} days.` : 'Nothing open.'}
            />
            <Tile
              label="Days since last close"
              value={day(a.daysSinceLastClose)}
              className={a.daysSinceLastClose !== null && a.daysSinceLastClose > 60 ? 'text-amber-700 dark:text-amber-400' : undefined}
              note={a.lastClosed ? `Last report closed ${fmtDate(a.lastClosed)}.` : 'No report has closed yet.'}
            />
            <Tile label="Mean days to close" value={day(a.meanDaysToClose)} note={`Over the ${a.closedCount} closed reports only.`} />
            <Tile
              label="Mean age of open"
              value={day(a.meanAgeOpen)}
              note="Days since opened, and rising until they close. Read it beside time to close."
            />
            <Tile
              label="Open trend"
              value={a.months.length > 1 ? `${a.months[Math.max(0, a.months.length - 4)].open} → ${a.open.length}` : String(a.open.length)}
              note="Open at the end of the month three months back, and now."
            />
          </div>

          <div className="flex flex-col gap-2">
            <h2 className="text-lg font-semibold">Opened, closed, and open by month</h2>
            <BacklogChart months={a.months} />
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-fd-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block size-2.5 rounded-sm bg-sky-500/70" /> Opened
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block size-2.5 rounded-sm bg-emerald-500/70" /> Closed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-0 w-5 border-t-2 border-amber-500" /> Open at month end (the last at the status date)
              </span>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <h2 className="text-lg font-semibold">Aging</h2>
              <div className="space-y-1.5 rounded-lg border border-fd-border p-3">
                {a.aging.map((b, i) => {
                  const old = i === a.aging.length - 1;
                  return (
                    <div key={b.label} className="grid grid-cols-[6rem_1fr_2rem] items-center gap-2 text-xs">
                      <span className={cn(old && b.count > 0 && 'font-semibold text-red-600 dark:text-red-400')}>{b.label} days</span>
                      <div className="h-3 rounded bg-fd-secondary">
                        <div className={cn('h-3 rounded', old ? 'bg-red-500/70' : 'bg-amber-500/60')} style={{ width: `${(b.count / maxAging) * 100}%` }} />
                      </div>
                      <span className="text-right font-mono">{b.count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <h2 className="text-lg font-semibold">Oldest open reports</h2>
              {a.open.length ? (
                <ul className="divide-y divide-fd-border rounded-lg border border-fd-border text-xs">
                  {a.open.slice(0, 6).map((r) => (
                    <li key={r.id} className="flex items-baseline gap-2 px-3 py-1.5">
                      <span className="font-mono font-semibold">{r.id}</span>
                      <span className="min-w-0 flex-1 truncate text-fd-muted-foreground" title={r.description}>
                        {r.description || `opened ${r.opened}`}
                      </span>
                      <span className={cn('font-mono', r.age > 90 && 'text-red-600 dark:text-red-400')}>{r.age} d</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-fd-muted-foreground">No reports open at the status date.</p>
              )}
            </div>
          </div>
        </>
      ) : (
        <p className="rounded-lg border border-fd-border px-4 py-6 text-center text-sm text-fd-muted-foreground">
          Paste failure reports to see the backlog.
        </p>
      )}

      <div className="flex flex-col gap-3 rounded-xl border border-fd-border p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <p className="text-sm font-semibold">The same measures as DAX</p>
            <p className="text-sm text-fd-muted-foreground">
              On a <code className="text-xs">Reports</code> table with <code className="text-xs">OpenedDate</code> and{' '}
              <code className="text-xs">ClosedDate</code>
              {relevantOnly ? ', filtered to relevant reports' : ''}. Make the date table end at your status date, so
              cards show the position on that day.
            </p>
          </div>
          <button
            type="button"
            onClick={async () => {
              await navigator.clipboard.writeText(dax);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
            className="flex shrink-0 items-center gap-1.5 rounded-md border border-fd-border px-2.5 py-1 text-xs text-fd-muted-foreground transition-colors hover:bg-fd-accent"
          >
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
        <pre className="max-h-[28rem] overflow-auto rounded-lg bg-fd-secondary px-4 py-3 text-sm">
          <code>{highlightCode(dax)}</code>
        </pre>
      </div>
    </div>
  );
}
