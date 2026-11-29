import Link from 'next/link';
import { cn } from '@/lib/cn';
import { MASS_LIMIT, SUMMARIES, subsystemsAt, type Status } from '@/lib/tpm';

const LATEST = SUMMARIES.length - 1;
const CDR = SUMMARIES.findIndex((s) => s.milestone === 'CDR');
const cdr = SUMMARIES[CDR];
const latest = SUMMARIES[LATEST];
const subs = subsystemsAt(LATEST);
const reserve = MASS_LIMIT - subs.reduce((a, s) => a + s.allocation, 0);

const W = 600;
const H = 250;
const PAD = { l: 44, r: 16, t: 16, b: 34 };
const Y_MAX = 0.4;
const x = (i: number) => PAD.l + (i / (SUMMARIES.length - 1)) * (W - PAD.l - PAD.r);
const y = (v: number) => H - PAD.b - (v / Y_MAX) * (H - PAD.t - PAD.b);
const line = (vals: number[]) => vals.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');

const STATUS_FILL: Record<Status, string> = {
  Green: 'fill-emerald-500',
  Amber: 'fill-amber-500',
  Red: 'fill-red-500',
};
const pct = (v: number) => `${(v * 100).toFixed(1)}%`;
const kg = (v: number) => `${v.toFixed(1)} kg`;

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

function SvgBadge({ cx, cy, n, className }: { cx: number; cy: number; n: string; className: string }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={9} className={className} />
      <text x={cx} y={cy + 4} textAnchor="middle" className="fill-white text-[12px] font-bold">
        {n}
      </text>
    </g>
  );
}

// inTutorial: rendered on the tutorial itself, so the caption doesn't link back to it.
export function TpmAnatomyDiagram({ inTutorial = false }: { inTutorial?: boolean }) {
  const barMax = Math.max(...subs.map((s) => Math.max(s.allocation, s.predicted)));

  return (
    <div id="tpm-diagram" className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5">
      <p className="mb-1 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        Anatomy of a TPM margin report
      </p>
      <p className="mb-3 text-xs text-fd-muted-foreground">
        {inTutorial ? (
          'This tutorial'
        ) : (
          <>
            The{' '}
            <Link href="/tutorials/build-a-tpm-mass-budget-dashboard" className="underline">
              TPM tutorial
            </Link>
          </>
        )}
        &apos;s spacecraft mass budget: a {MASS_LIMIT} kg launch limit, seven subsystems, six quarterly reports. Margin
        is the share of the limit not yet used by predicted mass.
      </p>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label={`Mass margin by report. Margin falls below the planned profile from PDR to CDR, lowest at ${pct(cdr.marginPct)} against a planned ${pct(cdr.planned)}, then recovers to ${pct(latest.marginPct)}.`}
      >
        {[0, 0.1, 0.2, 0.3, 0.4].map((v) => (
          <g key={v}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} className="stroke-fd-border" />
            <text x={PAD.l - 6} y={y(v) + 4} textAnchor="end" className="fill-fd-muted-foreground text-[12px]">
              {v * 100}%
            </text>
          </g>
        ))}
        {SUMMARIES.map((s, i) => (
          <text key={s.milestone} x={x(i)} y={H - PAD.b + 18} textAnchor="middle" className="fill-fd-muted-foreground text-[12px]">
            {s.milestone}
          </text>
        ))}

        {/* 3: CBE only, no growth allowance */}
        <path d={line(SUMMARIES.map((s) => s.cbeOnlyMarginPct))} fill="none" className="stroke-fd-muted-foreground/50" strokeWidth={1.5} strokeDasharray="2 4" />
        {/* 1: planned margin profile */}
        <path d={line(SUMMARIES.map((s) => s.planned))} fill="none" className="stroke-sky-500" strokeWidth={2} strokeDasharray="6 4" />
        {/* 2: predicted margin, points coloured by status */}
        <path d={line(SUMMARIES.map((s) => s.marginPct))} fill="none" className="stroke-fd-foreground/70" strokeWidth={2.5} />
        {SUMMARIES.map((s, i) => (
          <circle key={s.milestone} cx={x(i)} cy={y(s.marginPct)} r={5.5} className={cn(STATUS_FILL[s.status], 'stroke-fd-background')} strokeWidth={2} />
        ))}

        <SvgBadge cx={x(1) + 10} cy={y(SUMMARIES[1].planned) + 22} n="1" className="fill-sky-500" />
        <SvgBadge cx={x(CDR) + 2} cy={y(cdr.marginPct) + 20} n="2" className="fill-amber-500" />
        <SvgBadge cx={x(CDR)} cy={y(cdr.cbeOnlyMarginPct) - 16} n="3" className="fill-slate-500" />
      </svg>

      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-fd-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-0 w-5 border-t-2 border-dashed border-sky-500" /> Planned margin
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-0 w-5 border-t-2 border-fd-foreground/70" /> Margin on predicted mass
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-0 w-5 border-t-2 border-dotted border-fd-muted-foreground/60" /> Margin on CBE
          alone
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-emerald-500" /> Green
          <span className="ml-1 size-2 rounded-full bg-amber-500" /> Amber
          <span className="ml-1 size-2 rounded-full bg-red-500" /> Red
        </span>
      </div>

      <div className="mt-4 rounded-lg border border-fd-border bg-fd-background p-3">
        <p className="mb-2 flex items-center gap-1.5 text-xs">
          <Badge n="4" className="bg-red-500" />
          <span>
            Subsystems at {latest.milestone}: predicted mass against each allocation (the line). The system is green,
            but two subsystems are over.
          </span>
        </p>
        <div className="space-y-1.5">
          {subs.map((s) => {
            const over = s.predicted > s.allocation;
            return (
              <div key={s.name} className="grid grid-cols-[5.5rem_1fr_4.5rem] items-center gap-2 text-xs">
                <span className={cn(over && 'font-semibold text-red-600 dark:text-red-400')}>{s.name}</span>
                <div className="relative h-3 rounded bg-fd-secondary">
                  <div
                    className={cn('absolute inset-y-0 left-0 rounded', over ? 'bg-red-500/70' : 'bg-emerald-500/60')}
                    style={{ width: `${(s.predicted / barMax) * 100}%` }}
                  />
                  <div
                    className="absolute inset-y-[-3px] w-0.5 bg-fd-foreground"
                    style={{ left: `${(s.allocation / barMax) * 100}%` }}
                    aria-hidden
                  />
                </div>
                <span className={cn('text-right font-mono', over ? 'text-red-600 dark:text-red-400' : 'text-fd-muted-foreground')}>
                  {s.margin >= 0 ? '+' : ''}
                  {s.margin.toFixed(1)} kg
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 space-y-2 text-xs">
        <div className="flex items-start gap-2">
          <Badge n="1" className="mt-0.5 bg-sky-500" />
          <p>
            <span className="font-semibold text-sky-600 dark:text-sky-400">The planned profile</span> — how much margin
            the program expects to still hold at each milestone, from 20% at SRR down to 6% near the end, as the design
            matures and the unknowns shrink.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="2" className="mt-0.5 bg-amber-500" />
          <p>
            <span className="font-semibold text-amber-600 dark:text-amber-400">Below plan is the warning</span> — margin
            is still positive from PDR to CDR, so nothing is over the limit, but it&apos;s below the profile: amber. At
            CDR, {kg(cdr.predicted)} predicted leaves {pct(cdr.marginPct)} against a planned {pct(cdr.planned)}. A
            payload lightweighting action brings {latest.milestone} back to {pct(latest.marginPct)}.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="3" className="mt-0.5 bg-slate-500" />
          <p>
            <span className="font-semibold">The growth allowance</span> — on current best estimates alone, CDR looks
            like {pct(cdr.cbeOnlyMarginPct)} margin and green. The {kg(cdr.allowance)} allowance for items that are
            still estimated or calculated is what turns it amber.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="4" className="mt-0.5 bg-red-500" />
          <p>
            <span className="font-semibold text-red-600 dark:text-red-400">System margin can hide subsystem overruns</span>{' '}
            — Payload and Harness are over their allocations, covered for now by the {reserve} kg system reserve. Report
            both levels.
          </p>
        </div>
      </div>
    </div>
  );
}
