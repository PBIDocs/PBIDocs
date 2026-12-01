import { cn } from '@/lib/cn';
import { FAILURE_HOURS, FIT, REACH_HOURS, TARGET_MTBF, TEST_HOURS, instMtbfAt } from '@/lib/reliability-growth';

const W = 600;
const H = 270;
const PAD = { l: 46, r: 16, t: 16, b: 38 };
const X_MAX = 3000;
const Y_MAX = 300;
const x = (h: number) => PAD.l + (h / X_MAX) * (W - PAD.l - PAD.r);
const y = (v: number) => H - PAD.b - (v / Y_MAX) * (H - PAD.t - PAD.b);
// Rounded so server and browser render identical coordinates (Math.pow can differ in the last digit).
const r1 = (v: number) => Math.round(v * 10) / 10;

const curve = (from: number, to: number) => {
  const pts: string[] = [];
  for (let h = from; h <= to + 1e-9; h += 25) pts.push(`${pts.length ? 'L' : 'M'}${r1(x(h))},${r1(y(instMtbfAt(h, FIT.lambda, FIT.beta)))}`);
  return pts.join(' ');
};

const cumPoints = [...FAILURE_HOURS.map((t, i) => ({ t, v: t / (i + 1) })), { t: TEST_HOURS, v: FIT.cumulativeMtbf }];
const h0 = (v: number) => Math.round(v).toLocaleString('en-US');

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
      <circle cx={r1(cx)} cy={r1(cy)} r={9} className={className} />
      <text x={r1(cx)} y={r1(cy + 4)} textAnchor="middle" className="fill-white text-[12px] font-bold">
        {n}
      </text>
    </g>
  );
}

export function ReliabilityGrowthDiagram() {
  const nowY = y(FIT.instantaneousMtbf);
  return (
    <div id="reliability-growth-diagram" className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5">
      <p className="mb-1 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        Anatomy of a reliability growth curve
      </p>
      <p className="mb-3 text-xs text-fd-muted-foreground">
        A test-fix-test program: {FIT.n} failures in {h0(TEST_HOURS)} test hours, each followed by a design fix, against
        a {TARGET_MTBF}-hour MTBF requirement.
      </p>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label={`MTBF against test hours. Cumulative MTBF reaches ${h0(FIT.cumulativeMtbf)} hours at ${h0(TEST_HOURS)} test hours, while the instantaneous MTBF is ${h0(FIT.instantaneousMtbf)} hours and is projected to reach the ${TARGET_MTBF}-hour requirement at about ${h0(REACH_HOURS)} test hours.`}
      >
        {[0, 100, 200, 300].map((v) => (
          <g key={v}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} className="stroke-fd-border" />
            <text x={PAD.l - 6} y={y(v) + 4} textAnchor="end" className="fill-fd-muted-foreground text-[12px]">
              {v}
            </text>
          </g>
        ))}
        {[0, 1000, 2000, 3000].map((h) => (
          <text key={h} x={x(h)} y={H - PAD.b + 18} textAnchor="middle" className="fill-fd-muted-foreground text-[12px]">
            {h.toLocaleString('en-US')}
          </text>
        ))}
        <text x={(PAD.l + W - PAD.r) / 2} y={H - 4} textAnchor="middle" className="fill-fd-muted-foreground text-[11px]">
          Cumulative test hours
        </text>
        <text x={12} y={(PAD.t + H - PAD.b) / 2} textAnchor="middle" transform={`rotate(-90 12 ${(PAD.t + H - PAD.b) / 2})`} className="fill-fd-muted-foreground text-[11px]">
          MTBF (hours)
        </text>

        {/* requirement */}
        <line x1={PAD.l} x2={W - PAD.r} y1={y(TARGET_MTBF)} y2={y(TARGET_MTBF)} className="stroke-red-500/70" strokeWidth={1.5} strokeDasharray="6 4" />
        <text x={PAD.l + 6} y={y(TARGET_MTBF) - 6} className="fill-red-600 text-[11px] dark:fill-red-400">
          Requirement {TARGET_MTBF} h
        </text>
        {/* end of test so far */}
        <line x1={x(TEST_HOURS)} x2={x(TEST_HOURS)} y1={PAD.t} y2={H - PAD.b} className="stroke-fd-muted-foreground/40" strokeDasharray="2 3" />
        <text x={x(TEST_HOURS) - 4} y={PAD.t + 10} textAnchor="end" className="fill-fd-muted-foreground text-[11px]">
          Today
        </text>

        {/* 1: cumulative MTBF */}
        <path
          d={cumPoints.map((p, i) => `${i ? 'L' : 'M'}${r1(x(p.t))},${r1(y(p.v))}`).join(' ')}
          fill="none"
          className="stroke-slate-500"
          strokeWidth={1.5}
        />
        {cumPoints.map((p) => (
          <circle key={p.t} cx={r1(x(p.t))} cy={r1(y(p.v))} r={2.5} className="fill-slate-500" />
        ))}

        {/* 2: instantaneous MTBF, fitted; dashed beyond today */}
        <path d={curve(25, TEST_HOURS)} fill="none" className="stroke-sky-500" strokeWidth={2.5} />
        <path d={curve(TEST_HOURS, X_MAX)} fill="none" className="stroke-sky-500" strokeWidth={2} strokeDasharray="5 4" />
        <circle cx={r1(x(TEST_HOURS))} cy={r1(nowY)} r={5} className="fill-sky-500 stroke-fd-background" strokeWidth={2} />
        <circle cx={r1(x(REACH_HOURS))} cy={r1(y(TARGET_MTBF))} r={5} className="fill-emerald-500 stroke-fd-background" strokeWidth={2} />

        <SvgBadge cx={x(TEST_HOURS) + 16} cy={y(FIT.cumulativeMtbf) + 4} n="1" className="fill-slate-500" />
        <SvgBadge cx={x(TEST_HOURS) + 16} cy={nowY + 6} n="2" className="fill-sky-500" />
        <SvgBadge cx={x(REACH_HOURS)} cy={y(TARGET_MTBF) + 20} n="3" className="fill-emerald-500" />
        <SvgBadge cx={x(700)} cy={y(178)} n="4" className="fill-violet-500" />
      </svg>

      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-fd-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-0 w-5 border-t-2 border-slate-500" /> Cumulative MTBF (hours ÷ failures so far)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-0 w-5 border-t-2 border-sky-500" /> Instantaneous MTBF (fitted)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-0 w-5 border-t-2 border-dashed border-sky-500" /> Projection
        </span>
      </div>

      <div className="mt-4 space-y-2 text-xs">
        <div className="flex items-start gap-2">
          <Badge n="1" className="mt-0.5 bg-slate-500" />
          <p>
            <span className="font-semibold">Cumulative MTBF: {h0(FIT.cumulativeMtbf)} h</span> — {h0(TEST_HOURS)} hours ÷{' '}
            {FIT.n} failures. It averages in every early failure, including the ones whose causes were fixed long ago, so
            it understates the design as it stands.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="2" className="mt-0.5 bg-sky-500" />
          <p>
            <span className="font-semibold text-sky-600 dark:text-sky-400">
              Instantaneous MTBF: {h0(FIT.instantaneousMtbf)} h
            </span>{' '}
            — the fitted curve&apos;s value today: what the current configuration would achieve if testing and fixing
            stopped now. Test hours ÷ (failures × β).
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="3" className="mt-0.5 bg-emerald-500" />
          <p>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              Requirement met at about {h0(Math.round(REACH_HOURS / 10) * 10)} test hours
            </span>{' '}
            — about {h0(Math.round(REACH_HOURS / 10) * 10 - TEST_HOURS)} more, if failures keep being found and fixed at
            the same rate. Cumulative MTBF alone would suggest the program is barely halfway there.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="4" className="mt-0.5 bg-violet-500" />
          <p>
            <span className="font-semibold text-violet-600 dark:text-violet-400">β = {FIT.beta.toFixed(2)}</span> — the
            shape of the growth. Below 1, failures arrive more and more slowly: the fixes are working. About 1 means no
            growth, and above 1 means reliability is getting worse.
          </p>
        </div>
      </div>
    </div>
  );
}
