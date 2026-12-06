import { cn } from '@/lib/cn';

// The Semi-Additive Measures page's March 2026 inventory: snapshots on Fridays 13, 20, 27.
const SNAPSHOTS = [
  { day: 13, widget: 120, gadget: 80 },
  { day: 20, widget: 100, gadget: 90 },
  { day: 27, widget: 90, gadget: 70 },
];
const sum = SNAPSHOTS.reduce((a, s) => a + s.widget + s.gadget, 0);
const last = SNAPSHOTS[SNAPSHOTS.length - 1];
const closing = last.widget + last.gadget;
const average = sum / SNAPSHOTS.length;

const W = 600;
const H = 210;
const PAD = { l: 16, r: 16, t: 28, b: 34 };
const x = (day: number) => PAD.l + ((day - 0.5) / 31) * (W - PAD.l - PAD.r);
const Y_MAX = 240;
const y = (v: number) => H - PAD.b - (v / Y_MAX) * (H - PAD.t - PAD.b);
const BAR = 14;

const BADGE: Record<string, string> = {
  '1': 'bg-red-500',
  '2': 'bg-slate-500',
  '3': 'bg-emerald-500',
  '4': 'bg-violet-500',
};
const BADGE_FILL: Record<string, string> = {
  '1': 'fill-red-500',
  '2': 'fill-slate-500',
  '3': 'fill-emerald-500',
  '4': 'fill-violet-500',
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

function SvgBadge({ cx, cy, n }: { cx: number; cy: number; n: string }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={9} className={BADGE_FILL[n]} />
      <text x={cx} y={cy + 4} textAnchor="middle" className="fill-white text-[12px] font-bold">
        {n}
      </text>
    </g>
  );
}

const RESULTS = [
  { n: '1', label: 'SUM of Units', value: sum.toLocaleString('en-US'), tone: 'text-red-600 dark:text-red-400' },
  { n: '2', label: 'LASTDATE closing', value: '(blank)', tone: 'text-fd-muted-foreground' },
  { n: '3', label: 'Last snapshot closing', value: String(closing), tone: 'text-emerald-600 dark:text-emerald-400' },
  { n: '4', label: 'Average balance', value: average.toFixed(1), tone: 'text-violet-600 dark:text-violet-400' },
];

export function SemiAdditiveDiagram() {
  const avgY = y(average);
  return (
    <div id="semi-additive-diagram" className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5">
      <p className="mb-1 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        Anatomy of a closing balance
      </p>
      <p className="mb-3 text-xs text-fd-muted-foreground">
        March 2026, one month in a matrix. Inventory is counted on three Fridays; every other day has no row.
      </p>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label={`March 2026 with inventory snapshots on the 13th, 20th and 27th totaling ${SNAPSHOTS.map((s) => s.widget + s.gadget).join(', ')}. Summing them gives ${sum}; the last calendar day, March 31, has no snapshot; the last snapshot, March 27, gives ${closing}; the average is ${average.toFixed(1)}.`}
      >
        {/* day ticks */}
        {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
          <g key={d}>
            <line x1={x(d)} x2={x(d)} y1={H - PAD.b} y2={H - PAD.b + 4} className="stroke-fd-border" />
            {[1, 13, 20, 27, 31].includes(d) && (
              <text x={x(d)} y={H - PAD.b + 18} textAnchor="middle" className="fill-fd-muted-foreground text-[12px]">
                {d === 1 ? 'Mar 1' : d}
              </text>
            )}
          </g>
        ))}
        <line x1={PAD.l} x2={W - PAD.r} y1={H - PAD.b} y2={H - PAD.b} className="stroke-fd-border" />

        {/* average line */}
        <line x1={PAD.l} x2={W - PAD.r} y1={avgY} y2={avgY} className="stroke-violet-500" strokeDasharray="5 4" strokeWidth={1.5} />

        {/* snapshots: Widget (bottom) + Gadget (top) */}
        {SNAPSHOTS.map((s) => {
          const isLast = s.day === last.day;
          return (
            <g key={s.day}>
              <rect x={x(s.day) - BAR / 2} y={y(s.widget)} width={BAR} height={y(0) - y(s.widget)} className={isLast ? 'fill-emerald-600/80' : 'fill-sky-500/60'} />
              <rect
                x={x(s.day) - BAR / 2}
                y={y(s.widget + s.gadget)}
                width={BAR}
                height={y(0) - y(s.gadget)}
                className={isLast ? 'fill-emerald-400/80' : 'fill-sky-300/60'}
              />
              <text x={x(s.day)} y={y(s.widget + s.gadget) - 6} textAnchor="middle" className="fill-fd-foreground text-[12px] font-semibold">
                {s.widget + s.gadget}
              </text>
            </g>
          );
        })}

        {/* March 31: the date LASTDATE uses, with no snapshot */}
        <rect x={x(31) - BAR / 2} y={y(40)} width={BAR} height={y(0) - y(40)} rx={2} className="fill-none stroke-fd-muted-foreground" strokeDasharray="3 3" />
        <text x={x(31)} y={y(40) - 6} textAnchor="middle" className="fill-fd-muted-foreground text-[11px]">
          no row
        </text>

        <SvgBadge cx={x(16.5)} cy={y(200) - 4} n="1" />
        <SvgBadge cx={x(31)} cy={y(40) - 26} n="2" />
        <SvgBadge cx={x(27) + 20} cy={y(closing) + 8} n="3" />
        <SvgBadge cx={x(3)} cy={avgY - 14} n="4" />
      </svg>

      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-fd-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block size-2.5 rounded-sm bg-sky-500/60" /> Widget
          <span className="ml-1 inline-block size-2.5 rounded-sm bg-sky-300/60" /> Gadget
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block size-2.5 rounded-sm bg-emerald-600/80" /> The closing snapshot
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-0 w-5 border-t-2 border-dashed border-violet-500" /> Average
        </span>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {RESULTS.map((r) => (
          <div key={r.n} className="flex items-center gap-2 rounded-lg border border-fd-border bg-fd-background px-2.5 py-2">
            <Badge n={r.n} />
            <span className="min-w-0">
              <span className="block truncate text-[10px] text-fd-muted-foreground">{r.label}</span>
              <span className={cn('block font-mono text-sm font-bold', r.tone)}>{r.value}</span>
            </span>
          </div>
        ))}
      </div>

      <div className="mt-4 space-y-2 text-xs">
        <div className="flex items-start gap-2">
          <Badge n="1" className="mt-0.5" />
          <p>
            <span className="font-semibold text-red-600 dark:text-red-400">SUM adds the three counts</span> —{' '}
            {SNAPSHOTS.map((s) => s.widget + s.gadget).join(' + ')} = {sum}. The warehouse never held {sum} units; it
            was counted three times.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="2" className="mt-0.5" />
          <p>
            <span className="font-semibold">LASTDATE looks at March 31</span>, the last day in the date table. It&apos;s a
            Tuesday with no count, so the closing balance is blank. So are CLOSINGBALANCEMONTH and its siblings.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="3" className="mt-0.5" />
          <p>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              MAX(Inventory[Date]) finds March 27
            </span>{' '}
            — the last day that actually has a row in this month: {last.widget} Widgets + {last.gadget} Gadgets ={' '}
            {closing}. That&apos;s the closing balance.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="4" className="mt-0.5" />
          <p>
            <span className="font-semibold text-violet-600 dark:text-violet-400">AVERAGEX over the dates</span> skips the
            empty days: ({SNAPSHOTS.map((s) => s.widget + s.gadget).join(' + ')}) / 3 = {average.toFixed(1)}, the
            average balance for a turnover ratio.
          </p>
        </div>
      </div>
    </div>
  );
}
