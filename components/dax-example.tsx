import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

// A small "see it work" panel for DAX function pages: a formula bar with the arguments
// colour-coded, a table visual with the input column outlined and the result column
// highlighted, and a numbered key. Modelled on the xlsdocs function examples.

type Badge = '1' | '2' | '3' | '4' | '✓';

const TONE: Record<Badge, { bg: string; text: string; chip: string }> = {
  '1': { bg: 'bg-sky-500', text: 'text-sky-600 dark:text-sky-400', chip: 'bg-sky-500/10 text-sky-700 dark:text-sky-300' },
  '2': { bg: 'bg-violet-500', text: 'text-violet-600 dark:text-violet-400', chip: 'bg-violet-500/10 text-violet-700 dark:text-violet-300' },
  '3': { bg: 'bg-amber-500', text: 'text-amber-600 dark:text-amber-400', chip: 'bg-amber-500/10 text-amber-700 dark:text-amber-300' },
  '4': { bg: 'bg-rose-500', text: 'text-rose-600 dark:text-rose-400', chip: 'bg-rose-500/10 text-rose-700 dark:text-rose-300' },
  '✓': { bg: 'bg-emerald-500', text: 'text-emerald-600 dark:text-emerald-400', chip: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' },
};

function Badge({ n, className }: { n: Badge; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white',
        TONE[n].bg,
        className,
      )}
    >
      {n}
    </span>
  );
}

// Colour the first occurrence of each highlighted fragment, in order.
function Formula({ text, highlights }: { text: string; highlights: { text: string; badge: Badge }[] }) {
  const parts: ReactNode[] = [];
  let rest = text;
  let key = 0;
  for (const h of highlights) {
    const i = rest.indexOf(h.text);
    if (i < 0) continue;
    if (i > 0) parts.push(<span key={key++}>{rest.slice(0, i)}</span>);
    parts.push(
      <span key={key++} className={cn('font-bold', TONE[h.badge].text)}>
        {h.text}
      </span>,
    );
    rest = rest.slice(i + h.text.length);
  }
  if (rest) parts.push(<span key={key++}>{rest}</span>);
  return <>{parts}</>;
}

export interface DaxExampleProps {
  name?: string;
  kind?: "Measure" | "Calculated column" | "Calculated table" | "DAX query" | "Role filter";
  formula: string;
  highlights?: { text: string; badge: Badge }[];
  title?: string;
  columns: string[];
  rows: (string | number | null)[][];
  inputCols?: number[];
  resultCol: number;
  marks?: { row: number; col: number; badge: Badge }[];
  totalRow?: (string | number | null)[];
  notes: { badge: Badge; label: string; text: string }[];
}

export function DaxExample({
  name,
  kind = "Measure",
  formula,
  highlights = [],
  title = 'Table visual',
  columns,
  rows,
  inputCols = [],
  resultCol,
  marks = [],
  totalRow,
  notes,
}: DaxExampleProps) {
  const markAt = (r: number, c: number) => marks.find((m) => m.row === r && m.col === c);
  const cell = (v: string | number | null) =>
    v === null || v === '' ? '' : typeof v === 'number' ? v.toLocaleString('en-US') : String(v);
  const allRows = totalRow ? [...rows, totalRow] : rows;

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5">
      <div className="mb-4 flex items-start gap-3 rounded-lg border border-fd-border bg-fd-background px-3 py-2">
        <span className="mt-1 shrink-0 text-xs text-fd-muted-foreground">{kind}</span>
        <span className="mt-0.5 shrink-0 font-serif text-sm text-fd-muted-foreground italic">fx</span>
        <code className="min-w-0 rounded bg-fd-secondary px-2 py-1 font-mono text-xs break-words">
          {name ? `${name} = ` : ""}
          <Formula text={formula} highlights={highlights} />
        </code>
      </div>

      <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">{title}</p>
      <div className="overflow-x-auto">
        <table className="text-sm">
          <thead>
            <tr>
              {columns.map((c, ci) => (
                <th
                  key={c}
                  className={cn(
                    'border border-fd-border bg-fd-secondary/60 px-3 py-1.5 text-left text-xs font-semibold whitespace-nowrap',
                    ci === resultCol && 'text-emerald-700 dark:text-emerald-400',
                  )}
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {allRows.map((row, ri) => {
              const isTotal = totalRow && ri === allRows.length - 1;
              return (
                <tr key={ri} className={cn(isTotal && 'font-semibold')}>
                  {row.map((v, ci) => {
                    const m = markAt(ri, ci);
                    const isResult = ci === resultCol;
                    const isInput = inputCols.includes(ci);
                    return (
                      <td
                        key={ci}
                        className={cn(
                          'border px-3 py-1.5 font-mono text-xs whitespace-nowrap',
                          isResult
                            ? 'border-emerald-500/60 bg-emerald-500/10 font-semibold'
                            : isInput
                              ? 'border-sky-500/50 bg-sky-500/5'
                              : 'border-fd-border bg-fd-background',
                          typeof v === 'number' && 'text-right',
                        )}
                      >
                        <span className="inline-flex items-center gap-2">
                          {v === null ? <span className="text-fd-muted-foreground/60 italic">(blank)</span> : cell(v)}
                          {m && <Badge n={m.badge} />}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ol className="mt-4 list-none space-y-2 pl-0">
        {notes.map((n, i) => (
          <li key={i} className="grid grid-cols-[1.25rem_minmax(0,1fr)] items-start gap-x-3 gap-y-1 text-sm sm:grid-cols-[1.25rem_9rem_minmax(0,1fr)]">
            <Badge n={n.badge} className="mt-0.5" />
            <span className={cn('w-fit rounded px-2 py-0.5 font-mono text-xs', TONE[n.badge].chip)}>{n.label}</span>
            <span className="col-start-2 sm:col-start-3">{n.text}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
