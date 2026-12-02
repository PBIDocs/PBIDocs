import { cn } from '@/lib/cn';
import {
  AGING,
  LAST_CLOSED,
  MEAN_AGE_OPEN,
  MEAN_DAYS_TO_CLOSE,
  MEAN_DAYS_TO_CLOSE_RELEVANT,
  MONTHS,
  OPEN_NOW,
  REPORTS,
} from '@/lib/fracas';

const W = 600;
const H = 230;
const PAD = { l: 34, r: 12, t: 14, b: 30 };
const Y_MAX = 6;
const slot = (W - PAD.l - PAD.r) / MONTHS.length;
const cx = (i: number) => PAD.l + slot * (i + 0.5);
const y = (v: number) => H - PAD.b - (v / Y_MAX) * (H - PAD.t - PAD.b);
const BAR = Math.min(14, slot / 3);

const fmtDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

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

function SvgBadge({ x, y: yy, n, className }: { x: number; y: number; n: string; className: string }) {
  return (
    <g>
      <circle cx={x} cy={yy} r={9} className={className} />
      <text x={x} y={yy + 4} textAnchor="middle" className="fill-white text-[12px] font-bold">
        {n}
      </text>
    </g>
  );
}

export function FracasDiagram() {
  const last = MONTHS.length - 1;
  const firstNoClose = MONTHS.findIndex((m, i) => i > 0 && MONTHS.slice(i).every((x) => x.closed === 0));
  const over90 = AGING[AGING.length - 1];
  const oldest = OPEN_NOW.reduce((a, r) => (r.age > a.age ? r : a));
  const maxAging = Math.max(...AGING.map((b) => b.count), 1);
  const minOpen = Math.min(...MONTHS.slice(0, last).map((m) => m.open));
  const minOpenMonth = MONTHS.find((m) => m.open === minOpen)!;

  return (
    <div id="fracas-diagram" className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5">
      <p className="mb-1 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        Anatomy of a FRACAS backlog
      </p>
      <p className="mb-3 text-xs text-fd-muted-foreground">
        {REPORTS.length} failure reports from a 2,000-hour test program, opened February to October 2026, as of{' '}
        {fmtDate(MONTHS[last].end)}.
      </p>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label={`Failure reports opened and closed each month, with the number open at month end rising from ${minOpen} at the end of ${minOpenMonth.label} to ${MONTHS[last].open}, and no reports closed since ${fmtDate(LAST_CLOSED)}.`}
      >
        {[0, 2, 4, 6].map((v) => (
          <g key={v}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} className="stroke-fd-border" />
            <text x={PAD.l - 6} y={y(v) + 4} textAnchor="end" className="fill-fd-muted-foreground text-[12px]">
              {v}
            </text>
          </g>
        ))}
        {MONTHS.map((m, i) => (
          <g key={m.end}>
            <rect x={cx(i) - BAR - 1} y={y(m.opened)} width={BAR} height={y(0) - y(m.opened)} rx={2} className="fill-sky-500/70" />
            <rect x={cx(i) + 1} y={y(m.closed)} width={BAR} height={y(0) - y(m.closed)} rx={2} className="fill-emerald-500/70" />
            <text x={cx(i)} y={H - PAD.b + 18} textAnchor="middle" className="fill-fd-muted-foreground text-[12px]">
              {m.label}
            </text>
          </g>
        ))}
        <path
          d={MONTHS.map((m, i) => `${i ? 'L' : 'M'}${cx(i).toFixed(1)},${y(m.open).toFixed(1)}`).join(' ')}
          fill="none"
          className="stroke-amber-500"
          strokeWidth={2.5}
        />
        {MONTHS.map((m, i) => (
          <circle key={m.end} cx={cx(i)} cy={y(m.open)} r={4} className="fill-amber-500 stroke-fd-background" strokeWidth={1.5} />
        ))}

        <SvgBadge x={cx(last) - 2} y={y(MONTHS[last].open) - 18} n="1" className="fill-amber-500" />
        {firstNoClose > 0 && (
          <SvgBadge x={(cx(firstNoClose) + cx(last)) / 2} y={y(0) - 14} n="2" className="fill-emerald-600" />
        )}
      </svg>

      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-fd-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block size-2.5 rounded-sm bg-sky-500/70" /> Opened in the month
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block size-2.5 rounded-sm bg-emerald-500/70" /> Closed in the month
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-0 w-5 border-t-2 border-amber-500" /> Open at month end
        </span>
      </div>

      <div className="mt-4 rounded-lg border border-fd-border bg-fd-background p-3">
        <p className="mb-2 flex items-center gap-1.5 text-xs">
          <Badge n="3" className="bg-red-500" />
          <span>Open reports by age on {fmtDate(MONTHS[last].end)}, in days since opened</span>
        </p>
        <div className="space-y-1.5">
          {AGING.map((b, i) => {
            const old = i === AGING.length - 1;
            return (
              <div key={b.label} className="grid grid-cols-[4.5rem_1fr_1.5rem] items-center gap-2 text-xs">
                <span className={cn(old && b.count > 0 && 'font-semibold text-red-600 dark:text-red-400')}>{b.label}</span>
                <div className="h-3 rounded bg-fd-secondary">
                  <div
                    className={cn('h-3 rounded', old ? 'bg-red-500/70' : 'bg-amber-500/60')}
                    style={{ width: `${(b.count / maxAging) * 100}%` }}
                  />
                </div>
                <span className="text-right font-mono">{b.count}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 space-y-2 text-xs">
        <div className="flex items-start gap-2">
          <Badge n="1" className="mt-0.5 bg-amber-500" />
          <p>
            <span className="font-semibold text-amber-600 dark:text-amber-400">The backlog is growing</span> — open
            reports at month end went from {minOpen} in {minOpenMonth.label} to {MONTHS[last].open}. That line is the
            &quot;open at a date&quot; measure: every report opened on or before the date and not yet closed by it.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="2" className="mt-0.5 bg-emerald-600" />
          <p>
            <span className="font-semibold text-emerald-700 dark:text-emerald-400">Closures have stopped</span> — no
            report has closed since {fmtDate(LAST_CLOSED)}. Arrivals alone don&apos;t explain a growing backlog; the
            closure bars do.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="3" className="mt-0.5 bg-red-500" />
          <p>
            <span className="font-semibold text-red-600 dark:text-red-400">
              {over90.count} reports over 90 days
            </span>{' '}
            — the oldest, {oldest.id} ({oldest.description.toLowerCase()}), has been open {oldest.age} days. Aging is
            measured to the status date, so it keeps rising until the report closes.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="4" className="mt-0.5 bg-violet-500" />
          <p>
            <span className="font-semibold text-violet-600 dark:text-violet-400">
              Mean time to close: {Math.round(MEAN_DAYS_TO_CLOSE)} days, but…
            </span>{' '}
            it only counts reports that have closed, and the quick test-stand closures pull it down. Relevant reports
            took {MEAN_DAYS_TO_CLOSE_RELEVANT.toFixed(1)} days, and the {OPEN_NOW.length} still open average{' '}
            {Math.round(MEAN_AGE_OPEN)} days and counting.
          </p>
        </div>
      </div>
    </div>
  );
}
