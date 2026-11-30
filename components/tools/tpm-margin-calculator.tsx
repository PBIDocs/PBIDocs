'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Check, Copy } from 'lucide-react';
import { cn } from '@/lib/cn';
import { highlightCode } from '@/lib/highlight-code';
import {
  DEFAULT_ALLOCATIONS_TEXT,
  DEFAULT_ALLOWANCES,
  DEFAULT_LIMIT,
  DEFAULT_PLAN_TEXT,
  DEFAULT_ROWS_TEXT,
  MATURITIES,
  calculate,
  generateDax,
  parseInputs,
  type Maturity,
  type ReportResult,
  type Status,
} from '@/lib/tpm-tool';

const inputClass =
  'w-full rounded-lg border border-fd-border bg-fd-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-fd-ring';

const STATUS_STYLE: Record<Status, { fill: string; bg: string; text: string }> = {
  Green: { fill: 'fill-emerald-500', bg: 'bg-emerald-500', text: 'text-emerald-700 dark:text-emerald-400' },
  Amber: { fill: 'fill-amber-500', bg: 'bg-amber-500', text: 'text-amber-700 dark:text-amber-400' },
  Red: { fill: 'fill-red-500', bg: 'bg-red-500', text: 'text-red-700 dark:text-red-400' },
};

function num(text: string, fallback: number): number {
  const n = Number(text.replace(/[,\s%]/g, ''));
  return text.trim() !== '' && Number.isFinite(n) && n >= 0 ? n : fallback;
}

const pct = (v: number | null) => (v === null ? '—' : `${(v * 100).toFixed(1)}%`);

function Tile({ label, value, note, className }: { label: string; value: string; note: string; className?: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-fd-border p-3">
      <p className="text-xs font-semibold tracking-wide text-fd-muted-foreground uppercase">{label}</p>
      <p className={cn('font-mono text-2xl font-bold', className)}>{value}</p>
      <p className="text-xs text-fd-muted-foreground">{note}</p>
    </div>
  );
}

const W = 640;
const H = 260;
const PAD = { l: 46, r: 16, t: 14, b: 34 };

function MarginChart({
  reports,
  selected,
  onSelect,
}: {
  reports: ReportResult[];
  selected: number;
  onSelect: (i: number) => void;
}) {
  const values = reports.flatMap((r) => [r.marginPct, r.cbeOnlyMarginPct, r.planned ?? 0]);
  const yMax = Math.max(0.1, Math.ceil(Math.max(...values) * 10 - 1e-9) / 10);
  const yMin = Math.min(0, Math.floor(Math.min(...values) * 10 + 1e-9) / 10);
  const step = yMax - yMin > 0.6 ? 0.2 : 0.1;
  const ticks: number[] = [];
  for (let v = yMin; v <= yMax + 1e-9; v += step) ticks.push(Math.round(v * 100) / 100);
  const n = reports.length;
  const x = (i: number) => (n === 1 ? (PAD.l + W - PAD.r) / 2 : PAD.l + (i / (n - 1)) * (W - PAD.l - PAD.r));
  const y = (v: number) => H - PAD.b - ((v - yMin) / (yMax - yMin)) * (H - PAD.t - PAD.b);
  const path = (vals: (number | null)[]) => {
    let d = '';
    let pen = false;
    vals.forEach((v, i) => {
      if (v === null) {
        pen = false;
        return;
      }
      d += `${pen ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)} `;
      pen = true;
    });
    return d;
  };
  const labelEvery = Math.ceil(n / 8);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Margin by report against the planned profile">
      {ticks.map((v) => (
        <g key={v}>
          <line
            x1={PAD.l}
            x2={W - PAD.r}
            y1={y(v)}
            y2={y(v)}
            className={v === 0 ? 'stroke-red-500/60' : 'stroke-fd-border'}
            strokeWidth={v === 0 ? 1.5 : 1}
          />
          <text x={PAD.l - 6} y={y(v) + 4} textAnchor="end" className="fill-fd-muted-foreground text-[12px]">
            {Math.round(v * 100)}%
          </text>
        </g>
      ))}
      {reports.map((r, i) =>
        i % labelEvery === 0 || i === n - 1 ? (
          <text
            key={r.date}
            x={x(i)}
            y={H - PAD.b + 18}
            textAnchor="middle"
            className={cn('text-[12px]', i === selected ? 'fill-fd-foreground font-semibold' : 'fill-fd-muted-foreground')}
          >
            {r.label.length > 10 ? r.label.slice(0, 10) : r.label}
          </text>
        ) : null,
      )}
      <path
        d={path(reports.map((r) => r.cbeOnlyMarginPct))}
        fill="none"
        className="stroke-fd-muted-foreground/50"
        strokeWidth={1.5}
        strokeDasharray="2 4"
      />
      <path d={path(reports.map((r) => r.planned))} fill="none" className="stroke-sky-500" strokeWidth={2} strokeDasharray="6 4" />
      <path d={path(reports.map((r) => r.marginPct))} fill="none" className="stroke-fd-foreground/70" strokeWidth={2.5} />
      {reports.map((r, i) => (
        <g key={r.date} onClick={() => onSelect(i)} className="cursor-pointer">
          <circle cx={x(i)} cy={y(r.marginPct)} r={14} className="fill-transparent" />
          {i === selected && <circle cx={x(i)} cy={y(r.marginPct)} r={9} className="fill-none stroke-fd-foreground" strokeWidth={1.5} />}
          <circle cx={x(i)} cy={y(r.marginPct)} r={5.5} className={cn(STATUS_STYLE[r.status].fill, 'stroke-fd-background')} strokeWidth={2} />
        </g>
      ))}
    </svg>
  );
}

export function TpmMarginCalculator() {
  const [name, setName] = useState('Mass');
  const [unit, setUnit] = useState('kg');
  const [limitText, setLimitText] = useState(String(DEFAULT_LIMIT));
  const [allowText, setAllowText] = useState<Record<Maturity, string>>({
    Estimated: String(DEFAULT_ALLOWANCES.Estimated * 100),
    Calculated: String(DEFAULT_ALLOWANCES.Calculated * 100),
    Measured: String(DEFAULT_ALLOWANCES.Measured * 100),
  });
  const [rowsText, setRowsText] = useState(DEFAULT_ROWS_TEXT);
  const [planText, setPlanText] = useState(DEFAULT_PLAN_TEXT);
  const [allocText, setAllocText] = useState(DEFAULT_ALLOCATIONS_TEXT);
  const [picked, setPicked] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const limit = num(limitText, DEFAULT_LIMIT) || DEFAULT_LIMIT;
  const allowances = useMemo(
    () =>
      Object.fromEntries(MATURITIES.map((m) => [m, num(allowText[m], DEFAULT_ALLOWANCES[m] * 100) / 100])) as Record<
        Maturity,
        number
      >,
    [allowText],
  );
  const parsed = useMemo(() => parseInputs(rowsText, planText, allocText), [rowsText, planText, allocText]);
  const result = useMemo(() => calculate(parsed, limit, allowances), [parsed, limit, allowances]);
  const dax = generateDax(name, unit, limit, allowances);

  const { reports } = result;
  const selected = picked !== null && picked < reports.length ? picked : reports.length - 1;
  const rep = reports[selected];
  const u = unit.trim() || 'kg';
  const qty = (v: number | null, signed = false) =>
    v === null ? '—' : `${signed && v >= 0 ? '+' : ''}${v.toLocaleString('en-US', { maximumFractionDigits: 1, minimumFractionDigits: 1 })} ${u}`;
  const barMax = rep ? Math.max(1, ...rep.items.map((i) => Math.max(i.predicted, i.allocation ?? 0))) : 1;
  const overCount = rep ? rep.items.filter((i) => i.margin !== null && i.margin < 0).length : 0;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-5 rounded-xl border border-fd-border p-5">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Tracking
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Unit
            <input type="text" value={unit} onChange={(e) => setUnit(e.target.value)} className={cn(inputClass, 'font-mono')} />
          </label>
          <label className="col-span-2 flex flex-col gap-1.5 text-sm font-medium sm:col-span-1">
            Not-to-exceed limit
            <input
              type="text"
              inputMode="decimal"
              value={limitText}
              onChange={(e) => setLimitText(e.target.value)}
              className={cn(inputClass, 'font-mono')}
            />
          </label>
        </div>

        <div className="flex flex-col gap-1.5">
          <p className="text-sm font-medium">Growth allowance by maturity</p>
          <div className="grid grid-cols-3 gap-3">
            {MATURITIES.map((m) => (
              <label key={m} className="flex flex-col gap-1 text-xs text-fd-muted-foreground">
                {m}
                <span className="flex items-center gap-1.5">
                  <input
                    type="text"
                    inputMode="decimal"
                    value={allowText[m]}
                    onChange={(e) => setAllowText((a) => ({ ...a, [m]: e.target.value }))}
                    className={cn(inputClass, 'font-mono')}
                  />
                  %
                </span>
              </label>
            ))}
          </div>
          <p className="text-xs text-fd-muted-foreground">
            Illustrative defaults. Use the percentages from your program&apos;s mass properties or resource control plan.
          </p>
        </div>

        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Budget history
          <textarea
            value={rowsText}
            onChange={(e) => setRowsText(e.target.value)}
            rows={9}
            spellCheck={false}
            className={cn(inputClass, 'resize-y font-mono text-xs')}
          />
          <span className="text-xs font-normal text-fd-muted-foreground">
            One row per item per report: report date, item, current best estimate, maturity (Estimated, Calculated, or
            Measured). Comma or tab separated, so a copy from Excel works. Each report should list every item, not just
            the ones that changed.
          </span>
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Planned margin profile
            <textarea
              value={planText}
              onChange={(e) => setPlanText(e.target.value)}
              rows={6}
              spellCheck={false}
              className={cn(inputClass, 'resize-y font-mono text-xs')}
            />
            <span className="text-xs font-normal text-fd-muted-foreground">
              Report date, milestone, planned margin (20% or 0.2). Optional, but without it nothing can be amber.
            </span>
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Allocations
            <textarea
              value={allocText}
              onChange={(e) => setAllocText(e.target.value)}
              rows={6}
              spellCheck={false}
              className={cn(inputClass, 'resize-y font-mono text-xs')}
            />
            <span className="text-xs font-normal text-fd-muted-foreground">
              Item, allocation. Optional: adds each item&apos;s margin against its own share.
            </span>
          </label>
        </div>

        {(parsed.errors.length > 0 || result.warnings.length > 0) && (
          <ul className="flex flex-col gap-1 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300">
            {[...parsed.errors, ...result.warnings].slice(0, 6).map((e) => (
              <li key={e}>{e}</li>
            ))}
            {parsed.errors.length + result.warnings.length > 6 && (
              <li>…and {parsed.errors.length + result.warnings.length - 6} more.</li>
            )}
          </ul>
        )}

        <p className="text-xs text-fd-muted-foreground">
          Pre-filled with the spacecraft mass budget from the{' '}
          <Link href="/tutorials/build-a-tpm-mass-budget-dashboard" className="text-fd-primary hover:underline">
            TPM tutorial
          </Link>
          .
        </p>
      </div>

      {rep ? (
        <>
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium">Report</span>
              {reports.map((r, i) => (
                <button
                  key={r.date}
                  type="button"
                  onClick={() => setPicked(i)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                    i === selected
                      ? 'border-fd-primary bg-fd-primary text-fd-primary-foreground'
                      : 'border-fd-border text-fd-muted-foreground hover:text-fd-foreground',
                  )}
                >
                  <span className={cn('size-2 rounded-full', STATUS_STYLE[r.status].bg)} />
                  {r.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Tile
                label="Status"
                value={rep.status}
                className={STATUS_STYLE[rep.status].text}
                note={
                  rep.status === 'Red'
                    ? `Predicted ${name.toLowerCase()} is over the limit.`
                    : rep.status === 'Amber'
                      ? 'Under the limit, but below the planned margin.'
                      : rep.planned === null
                        ? 'Under the limit. No planned margin for this report.'
                        : 'At or above the planned margin.'
                }
              />
              <Tile label="Margin" value={pct(rep.marginPct)} note={`${qty(rep.margin)} of a ${qty(limit)} limit.`} />
              <Tile
                label="Planned margin"
                value={pct(rep.planned)}
                note={
                  rep.planned === null
                    ? 'Add this date to the planned profile.'
                    : `${rep.marginPct >= rep.planned ? 'Ahead of' : 'Behind'} plan by ${Math.abs((rep.marginPct - rep.planned) * 100).toFixed(1)} points.`
                }
              />
              <Tile label="Predicted" value={qty(rep.predicted)} note="Current best estimates plus growth allowance." />
              <Tile label="CBE" value={qty(rep.cbe)} note={`${pct(rep.cbeOnlyMarginPct)} margin if nothing grew.`} />
              <Tile
                label="Growth allowance"
                value={qty(rep.allowance)}
                note="What the items still estimated or calculated may yet add."
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <h2 className="text-lg font-semibold">Margin by report</h2>
            <MarginChart reports={reports} selected={selected} onSelect={setPicked} />
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-fd-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-0 w-5 border-t-2 border-dashed border-sky-500" /> Planned margin
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-0 w-5 border-t-2 border-fd-foreground/70" /> Margin on predicted
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-0 w-5 border-t-2 border-dotted border-fd-muted-foreground/60" /> Margin on
                CBE alone
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-emerald-500" /> Green
                <span className="ml-1 size-2 rounded-full bg-amber-500" /> Amber
                <span className="ml-1 size-2 rounded-full bg-red-500" /> Red
              </span>
            </div>
            <div className="mt-2 overflow-x-auto rounded-lg border border-fd-border">
              <table className="w-full text-sm">
                <thead className="bg-fd-secondary/60 text-left text-xs">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Report</th>
                    <th className="hidden px-3 py-2 text-right font-semibold sm:table-cell">Predicted</th>
                    <th className="px-3 py-2 text-right font-semibold">Margin</th>
                    <th className="px-3 py-2 text-right font-semibold">Plan</th>
                    <th className="px-3 py-2 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((r, i) => (
                    <tr
                      key={r.date}
                      onClick={() => setPicked(i)}
                      className={cn('cursor-pointer border-t border-fd-border', i === selected && 'bg-fd-secondary/40')}
                    >
                      <td className="px-3 py-2 whitespace-nowrap">
                        {r.label}
                        {r.label !== r.date && <span className="ml-2 hidden text-xs text-fd-muted-foreground sm:inline">{r.date}</span>}
                      </td>
                      <td className="hidden px-3 py-2 text-right font-mono whitespace-nowrap sm:table-cell">{qty(r.predicted)}</td>
                      <td className="px-3 py-2 text-right font-mono">{pct(r.marginPct)}</td>
                      <td className="px-3 py-2 text-right font-mono">{pct(r.planned)}</td>
                      <td className={cn('px-3 py-2 font-semibold', STATUS_STYLE[r.status].text)}>{r.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">Items at {rep.label}</h2>
            <p className="text-sm text-fd-muted-foreground">
              Predicted {name.toLowerCase()} per item
              {parsed.allocations.size > 0 ? ' against its allocation (the line)' : ''}.
              {overCount > 0 && rep.status !== 'Red' && (
                <>
                  {' '}
                  The system is {rep.status.toLowerCase()}, but {overCount} {overCount === 1 ? 'item is' : 'items are'} over
                  {overCount === 1 ? ' its allocation' : ' their allocations'}
                  {result.reserve !== null && result.reserve > 0 ? `, covered for now by the ${qty(result.reserve)} system reserve` : ''}.
                </>
              )}
            </p>
            <div className="space-y-1.5 rounded-lg border border-fd-border p-3">
              {rep.items.map((it) => {
                const over = it.margin !== null && it.margin < 0;
                return (
                  <div key={it.name} className="grid grid-cols-[6rem_1fr_5rem] items-center gap-2 text-xs sm:grid-cols-[8rem_5.5rem_1fr_5.5rem]">
                    <span className={cn('truncate', over && 'font-semibold text-red-600 dark:text-red-400')} title={it.name}>
                      {it.name}
                    </span>
                    <span className="hidden text-fd-muted-foreground sm:inline">{it.maturity}</span>
                    <div className="relative h-3 rounded bg-fd-secondary">
                      <div
                        className={cn(
                          'absolute inset-y-0 left-0 rounded',
                          over ? 'bg-red-500/70' : it.margin === null ? 'bg-fd-primary/50' : 'bg-emerald-500/60',
                        )}
                        style={{ width: `${(it.predicted / barMax) * 100}%` }}
                      />
                      {it.allocation !== null && (
                        <div
                          className="absolute inset-y-[-3px] w-0.5 bg-fd-foreground"
                          style={{ left: `${(it.allocation / barMax) * 100}%` }}
                          aria-hidden
                        />
                      )}
                    </div>
                    <span
                      className={cn('text-right font-mono', over ? 'text-red-600 dark:text-red-400' : 'text-fd-muted-foreground')}
                    >
                      {it.margin === null ? qty(it.predicted) : qty(it.margin, true)}
                    </span>
                  </div>
                );
              })}
            </div>
            {parsed.allocations.size > 0 && (
              <p className="text-xs text-fd-muted-foreground">
                Right-hand figures are each item&apos;s margin against its allocation.
                {result.reserve !== null &&
                  (result.reserve >= 0
                    ? ` Allocations total ${qty(limit - result.reserve)}, leaving a ${qty(result.reserve)} system reserve.`
                    : ` Allocations total ${qty(limit - result.reserve)}, more than the limit.`)}
              </p>
            )}
          </div>
        </>
      ) : (
        <p className="rounded-lg border border-fd-border px-4 py-6 text-center text-sm text-fd-muted-foreground">
          Paste a budget history to see the margin.
        </p>
      )}

      <div className="flex flex-col gap-3 rounded-xl border border-fd-border p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <p className="text-sm font-semibold">The same measures as DAX</p>
            <p className="text-sm text-fd-muted-foreground">
              With your limit, unit, and growth allowances, on the tables from the{' '}
              <Link href="/tutorials/build-a-tpm-mass-budget-dashboard" className="text-fd-primary hover:underline">
                tutorial
              </Link>
              . Every measure returns the latest report in the current filter, so put{' '}
              <code className="text-xs">Reports[ReportDate]</code> on the axis to get the chart above.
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
