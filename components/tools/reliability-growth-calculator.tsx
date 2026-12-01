'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Check, Copy } from 'lucide-react';
import { cn } from '@/lib/cn';
import { highlightCode } from '@/lib/highlight-code';
import {
  DEFAULT_TIMES_TEXT,
  TARGET_MTBF,
  TEST_HOURS,
  analyzeGrowth,
  generateGrowthDax,
  instMtbfAt,
  parseFailureTimes,
} from '@/lib/reliability-growth';

const inputClass =
  'w-full rounded-lg border border-fd-border bg-fd-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-fd-ring';

function num(text: string): number | null {
  const n = Number(text.replace(/[,\s]/g, ''));
  return text.trim() !== '' && Number.isFinite(n) && n > 0 ? n : null;
}

// Smallest 1, 2, 2.5, or 5 x 10^k at or above v.
function niceCeil(v: number): number {
  const p = 10 ** Math.floor(Math.log10(v));
  for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= v) return m * p;
  return 10 * p;
}

// An axis from 0 to at least v, in four or five round steps.
function niceAxis(v: number): { max: number; step: number } {
  const step = niceCeil(v / 4);
  const max = Math.ceil(v / step - 1e-9) * step;
  return { max, step };
}
const ticksOf = ({ max, step }: { max: number; step: number }) =>
  Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step);

const r1 = (v: number) => Math.round(v * 10) / 10;
const h0 = (v: number) => Math.round(v).toLocaleString('en-US');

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
const H = 280;
const PAD = { l: 50, r: 16, t: 16, b: 40 };

function GrowthChart({
  times,
  T,
  target,
  lambda,
  beta,
  reach,
  xMax,
}: {
  times: number[];
  T: number;
  target: number;
  lambda: number;
  beta: number;
  reach: number | null;
  xMax: number;
}) {
  const cum = [...times.map((t, i) => ({ t, v: t / (i + 1) })), { t: T, v: T / times.length }];
  const inst = (h: number) => instMtbfAt(h, lambda, beta);
  const yAxis = niceAxis(Math.max(target, ...cum.map((p) => p.v), inst(T), inst(xMax)) * 1.08);
  const yMax = yAxis.max;
  const x = (h: number) => PAD.l + (h / xMax) * (W - PAD.l - PAD.r);
  const y = (v: number) => H - PAD.b - (Math.min(v, yMax * 1.05) / yMax) * (H - PAD.t - PAD.b);
  const curve = (from: number, to: number) => {
    const pts: string[] = [];
    const step = (to - from) / 60;
    for (let i = 0; i <= 60; i++) {
      const h = from + i * step;
      pts.push(`${i ? 'L' : 'M'}${r1(x(h))},${r1(y(inst(h)))}`);
    }
    return pts.join(' ');
  };
  const xTicks = ticksOf(niceAxis(xMax));
  const yTicks = ticksOf(yAxis);
  const start = Math.max(times[0] * 0.5, xMax / 200);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Cumulative and instantaneous MTBF against cumulative test hours">
      {yTicks.map((v) => (
        <g key={v}>
          <line x1={PAD.l} x2={W - PAD.r} y1={r1(y(v))} y2={r1(y(v))} className="stroke-fd-border" />
          <text x={PAD.l - 6} y={r1(y(v) + 4)} textAnchor="end" className="fill-fd-muted-foreground text-[12px]">
            {h0(v)}
          </text>
        </g>
      ))}
      {xTicks.map((h) => (
        <text key={h} x={r1(x(h))} y={H - PAD.b + 18} textAnchor="middle" className="fill-fd-muted-foreground text-[12px]">
          {h0(h)}
        </text>
      ))}
      <text x={(PAD.l + W - PAD.r) / 2} y={H - 4} textAnchor="middle" className="fill-fd-muted-foreground text-[11px]">
        Cumulative test hours
      </text>

      <line x1={PAD.l} x2={W - PAD.r} y1={r1(y(target))} y2={r1(y(target))} className="stroke-red-500/70" strokeWidth={1.5} strokeDasharray="6 4" />
      <text x={PAD.l + 6} y={r1(y(target) - 6)} className="fill-red-600 text-[11px] dark:fill-red-400">
        Requirement {h0(target)} h
      </text>
      <line x1={r1(x(T))} x2={r1(x(T))} y1={PAD.t} y2={H - PAD.b} className="stroke-fd-muted-foreground/40" strokeDasharray="2 3" />
      <text x={r1(x(T) - 4)} y={PAD.t + 10} textAnchor="end" className="fill-fd-muted-foreground text-[11px]">
        End of test
      </text>

      <path d={cum.map((p, i) => `${i ? 'L' : 'M'}${r1(x(p.t))},${r1(y(p.v))}`).join(' ')} fill="none" className="stroke-slate-500" strokeWidth={1.5} />
      {cum.map((p, i) => (
        <circle key={i} cx={r1(x(p.t))} cy={r1(y(p.v))} r={2.5} className="fill-slate-500" />
      ))}
      <path d={curve(start, T)} fill="none" className="stroke-sky-500" strokeWidth={2.5} />
      {xMax > T && <path d={curve(T, xMax)} fill="none" className="stroke-sky-500" strokeWidth={2} strokeDasharray="5 4" />}
      <circle cx={r1(x(T))} cy={r1(y(inst(T)))} r={5} className="fill-sky-500 stroke-fd-background" strokeWidth={2} />
      {reach !== null && reach > T && reach <= xMax && (
        <circle cx={r1(x(reach))} cy={r1(y(target))} r={5} className="fill-emerald-500 stroke-fd-background" strokeWidth={2} />
      )}
    </svg>
  );
}

export function ReliabilityGrowthCalculator() {
  const [timesText, setTimesText] = useState(DEFAULT_TIMES_TEXT);
  const [testHoursText, setTestHoursText] = useState(String(TEST_HOURS));
  const [targetText, setTargetText] = useState(String(TARGET_MTBF));
  const [copied, setCopied] = useState(false);

  const parsed = useMemo(() => parseFailureTimes(timesText), [timesText]);
  const last = parsed.times[parsed.times.length - 1] ?? 0;
  const T = num(testHoursText) ?? last;
  const target = num(targetText) ?? TARGET_MTBF;
  const { fit, reach, warnings } = useMemo(() => analyzeGrowth(parsed.times, T, target), [parsed.times, T, target]);
  const Tfit = Math.max(T, last);

  // Show the projection out to the target, but not beyond four times the test so far.
  const xMax = Tfit > 0 ? niceAxis(Math.min(Math.max(Tfit, reach ?? Tfit) * 1.08, Tfit * 4)).max : 1000;
  const dax = generateGrowthDax(Tfit, target, xMax);
  const met = fit !== null && fit.instantaneousMtbf >= target;
  const notes = [...parsed.errors, ...warnings];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-5 rounded-xl border border-fd-border p-5">
        <div className="grid gap-5 sm:grid-cols-[1fr_14rem]">
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Failure times
            <textarea
              value={timesText}
              onChange={(e) => setTimesText(e.target.value)}
              rows={10}
              spellCheck={false}
              className={cn(inputClass, 'resize-y font-mono text-xs')}
            />
            <span className="text-xs font-normal text-fd-muted-foreground">
              One relevant failure per line: the cumulative test hours on the clock when it happened, not the hours since
              the previous one. Anything after a comma or tab, such as a description, is ignored.
            </span>
          </label>
          <div className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              Total test hours
              <input
                type="text"
                inputMode="decimal"
                value={testHoursText}
                onChange={(e) => setTestHoursText(e.target.value)}
                className={cn(inputClass, 'font-mono')}
              />
              <span className="text-xs font-normal text-fd-muted-foreground">
                How long the test has run in all, usually past the last failure.
              </span>
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              MTBF requirement (hours)
              <input
                type="text"
                inputMode="decimal"
                value={targetText}
                onChange={(e) => setTargetText(e.target.value)}
                className={cn(inputClass, 'font-mono')}
              />
            </label>
          </div>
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
          Pre-filled with the test log from{' '}
          <Link href="/docs/dax-patterns/reliability-growth" className="text-fd-primary hover:underline">
            Reliability Growth (Crow-AMSAA)
          </Link>
          .
        </p>
      </div>

      {fit && (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Tile
              label="β (growth shape)"
              value={fit.beta.toFixed(2)}
              className={fit.beta < 1 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}
              note={
                fit.beta < 0.95
                  ? `Failures are arriving more slowly: growth rate 1 − β = ${fit.growthRate.toFixed(2)}.`
                  : fit.beta <= 1.05
                    ? 'About 1: a roughly constant failure rate, so little or no growth.'
                    : 'Above 1: failures are arriving faster. Reliability is getting worse.'
              }
            />
            <Tile
              label="Instantaneous MTBF"
              value={`${h0(fit.instantaneousMtbf)} h`}
              className={met ? 'text-emerald-700 dark:text-emerald-400' : undefined}
              note={`The design as it stands, at ${h0(Tfit)} test hours. ${met ? 'Meets' : 'Below'} the ${h0(target)} h requirement.`}
            />
            <Tile
              label="Cumulative MTBF"
              value={`${h0(fit.cumulativeMtbf)} h`}
              note={`${h0(Tfit)} hours ÷ ${fit.n} failures: the whole test averaged, fixed failures included.`}
            />
            <Tile
              label="Hours to requirement"
              value={met ? 'Met' : reach === null ? '—' : h0(reach)}
              note={
                met
                  ? 'The current instantaneous MTBF already meets it.'
                  : reach === null
                    ? 'No growth, so no projection.'
                    : `Cumulative test hours at which the fitted curve reaches ${h0(target)} h.`
              }
            />
            <Tile
              label="Additional hours"
              value={met ? '0' : reach === null ? '—' : h0(Math.max(0, reach - Tfit))}
              note={
                reach === null || met
                  ? 'More test time needed to reach the requirement.'
                  : `About ${(reach / Tfit).toFixed(1)}× the test so far, if fixes keep coming at the same rate.`
              }
            />
            <Tile label="λ (scale)" value={fit.lambda.toPrecision(3)} note="Expected failures by t hours: λ × t^β." />
          </div>

          <div className="flex flex-col gap-2">
            <h2 className="text-lg font-semibold">Growth curve</h2>
            <GrowthChart times={parsed.times} T={Tfit} target={target} lambda={fit.lambda} beta={fit.beta} reach={reach} xMax={xMax} />
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-fd-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-0 w-5 border-t-2 border-slate-500" /> Cumulative MTBF at each failure
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-0 w-5 border-t-2 border-sky-500" /> Instantaneous MTBF (fitted)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-0 w-5 border-t-2 border-dashed border-sky-500" /> Projection
              </span>
            </div>
            {reach !== null && !met && reach > xMax && (
              <p className="text-xs text-fd-muted-foreground">
                The requirement is reached at about {h0(reach)} test hours, off the right of the chart.
              </p>
            )}
          </div>
        </>
      )}

      <div className="flex flex-col gap-3 rounded-xl border border-fd-border p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <p className="text-sm font-semibold">The same analysis as DAX</p>
            <p className="text-sm text-fd-muted-foreground">
              With your test hours and requirement, on a <code className="text-xs">Failures</code> table with one row per
              relevant failure. Paste each one into <strong className="text-fd-foreground">New measure</strong>.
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
