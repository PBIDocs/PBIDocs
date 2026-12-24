import { ArrowDown } from 'lucide-react';
import { cn } from '@/lib/cn';

// Sample rows, made up for the diagram. Every later stage is computed from these,
// so the numbers in each table always agree.
const ROWS = [
  { state: 'TEXAS', type: 'Hail', crops: 4000 },
  { state: 'KANSAS', type: 'Flood', crops: 0 },
  { state: 'IOWA', type: 'Hail', crops: 2500 },
  { state: 'TEXAS', type: 'Drought', crops: 9000 },
  { state: 'KANSAS', type: 'Tornado', crops: 1500 },
  { state: 'IOWA', type: 'Flood', crops: 0 },
  { state: 'TEXAS', type: 'Flood', crops: 0 },
  { state: 'KANSAS', type: 'Hail', crops: 6000 },
];

const kept = ROWS.filter((r) => r.crops > 0);
const grouped = Object.entries(
  kept.reduce<Record<string, number>>((acc, r) => {
    acc[r.state] = (acc[r.state] ?? 0) + r.crops;
    return acc;
  }, {}),
).map(([state, total]) => ({ state, total }));
const sorted = [...grouped].sort((a, b) => b.total - a.total);

const fmt = (n: number) => n.toLocaleString('en-US');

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

function Step({ n, color, code, note }: { n: string; color: string; code: string; note: string }) {
  return (
    <div className="my-2 flex flex-wrap items-center gap-2">
      <ArrowDown className="size-4 text-fd-muted-foreground" />
      <Badge n={n} className={color} />
      <code className="rounded bg-fd-background px-2 py-0.5 font-mono text-sm">{code}</code>
      <span className="text-xs text-fd-muted-foreground">{note}</span>
    </div>
  );
}

const th = 'px-3 py-1.5 text-left';
const td = 'px-3 py-1.5';

export function KqlPipelineDiagram() {
  return (
    <div id="anatomy-diagram" className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-5">
      <p className="mb-4 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        Anatomy of a KQL query: one table, piped through each step
      </p>

      <pre className="mb-4 overflow-x-auto rounded-lg border border-fd-border bg-fd-background p-3 font-mono text-sm leading-6">
        <span>StormEvents</span>
        {'\n'}
        <span className="text-amber-600 dark:text-amber-400">| where DamageCrops &gt; 0</span>
        {'\n'}
        <span className="text-sky-600 dark:text-sky-400">| summarize Total = sum(DamageCrops) by State</span>
        {'\n'}
        <span className="text-emerald-600 dark:text-emerald-400">| sort by Total desc</span>
      </pre>

      <p className="text-xs text-fd-muted-foreground">
        StormEvents: {ROWS.length} sample rows
      </p>
      <div className="mt-1 overflow-x-auto rounded-lg border border-fd-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-fd-secondary/50 text-xs text-fd-muted-foreground uppercase">
              <th className={th}>State</th>
              <th className={th}>EventType</th>
              <th className={cn(th, 'text-right')}>DamageCrops</th>
            </tr>
          </thead>
          <tbody className="font-mono">
            {ROWS.map((r, i) => (
              <tr
                key={i}
                className={cn('border-t border-fd-border', r.crops > 0 ? '' : 'line-through opacity-40')}
              >
                <td className={td}>{r.state}</td>
                <td className={td}>{r.type}</td>
                <td className={cn(td, 'text-right')}>{fmt(r.crops)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Step
        n="1"
        color="bg-amber-500"
        code="| where DamageCrops > 0"
        note={`${ROWS.length - kept.length} rows dropped, ${kept.length} pass on`}
      />
      <Step
        n="2"
        color="bg-sky-500"
        code="| summarize ... by State"
        note={`${kept.length} rows collapse to ${grouped.length}, one per State`}
      />
      <div className="overflow-x-auto rounded-lg border border-sky-500/40">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-fd-secondary/50 text-xs text-fd-muted-foreground uppercase">
              <th className={th}>State</th>
              <th className={cn(th, 'text-right')}>Total</th>
            </tr>
          </thead>
          <tbody className="font-mono">
            {grouped.map((g) => (
              <tr key={g.state} className="border-t border-fd-border">
                <td className={td}>{g.state}</td>
                <td className={cn(td, 'text-right')}>{fmt(g.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Step n="3" color="bg-emerald-500" code="| sort by Total desc" note="same rows, new order" />
      <div className="overflow-x-auto rounded-lg border border-emerald-500/40">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-fd-secondary/50 text-xs text-fd-muted-foreground uppercase">
              <th className={th}>State</th>
              <th className={cn(th, 'text-right')}>Total</th>
            </tr>
          </thead>
          <tbody className="font-mono">
            {sorted.map((g) => (
              <tr key={g.state} className="border-t border-fd-border">
                <td className={td}>{g.state}</td>
                <td className={cn(td, 'text-right')}>{fmt(g.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 space-y-2 text-xs">
        <div className="flex items-start gap-2">
          <Badge n="1" className="mt-0.5 bg-amber-500" />
          <p>
            <span className="font-mono text-amber-600 dark:text-amber-400">where</span> keeps only the rows that
            match, like a filter in Power Query or <span className="font-mono">FILTER</span> in DAX. Filter early, so
            every later step works on fewer rows.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="2" className="mt-0.5 bg-sky-500" />
          <p>
            <span className="font-mono text-sky-600 dark:text-sky-400">summarize</span> groups and aggregates, like
            Group By in Power Query. Only the <span className="font-mono">by</span> columns and the new aggregate
            columns survive: EventType is gone.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="3" className="mt-0.5 bg-emerald-500" />
          <p>
            <span className="font-mono text-emerald-600 dark:text-emerald-400">sort</span> only reorders. Each{' '}
            <span className="font-mono">|</span> hands the whole result to the next step, so the order of the lines is
            the order things happen.
          </p>
        </div>
      </div>
    </div>
  );
}
