'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';

type Cell = string | null;
type Row = Record<string, Cell>;
type File = { name: string; columns: string[]; rows: Cell[][] };

function buildFiles(newColumn: boolean, renamed: boolean, stray: boolean): File[] {
  const files: File[] = [
    { name: 'Sales Jan.csv', columns: ['Date', 'Product', 'Amount'], rows: [['01/03', 'Bolts', '120']] },
    {
      name: 'Sales Feb.csv',
      columns: ['Date', 'Product', renamed ? 'Sales Amount' : 'Amount'],
      rows: [['02/07', 'Nuts', '85']],
    },
    {
      name: 'Sales Mar.csv',
      columns: newColumn ? ['Date', 'Product', 'Amount', 'Region'] : ['Date', 'Product', 'Amount'],
      rows: [newColumn ? ['03/11', 'Washers', '64', 'East'] : ['03/11', 'Washers', '64']],
    },
  ];
  if (stray) files.push({ name: 'read me.txt', columns: ['Files go here monthly'], rows: [['Do not rename']] });
  return files;
}

function toRows(file: File): Row[] {
  return file.rows.map((r) => Object.fromEntries(file.columns.map((c, i) => [c, r[i]])));
}

// Combine Files: the expand step lists the sample file's (first file's) column names.
function generated(files: File[], filtered: boolean) {
  const used = filtered ? files.filter((f) => f.name.endsWith('.csv')) : files;
  const columns = ['Source.Name', ...files[0].columns];
  const rows = used.flatMap((f) => toRows(f).map((r) => ({ 'Source.Name': f.name, ...r })));
  return { columns, rows };
}

// Hand-written: Table.Combine takes the union of every file's columns.
function handWritten(files: File[], filtered: boolean) {
  const used = filtered ? files.filter((f) => f.name.endsWith('.csv')) : files;
  const columns = ['Source.Name'];
  for (const f of used) for (const c of f.columns) if (!columns.includes(c)) columns.push(c);
  const rows = used.flatMap((f) => toRows(f).map((r) => ({ 'Source.Name': f.name, ...r })));
  return { columns, rows };
}

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!on)}
      aria-pressed={on}
      className={cn(
        'rounded-full border px-3 py-1 text-xs transition-colors',
        on
          ? 'border-fd-primary bg-fd-primary/15 font-semibold text-fd-primary'
          : 'border-fd-border bg-fd-background text-fd-muted-foreground hover:text-fd-foreground',
      )}
    >
      {on ? '✓ ' : '+ '}
      {label}
    </button>
  );
}

function Result({
  title,
  code,
  data,
  notes,
}: {
  title: string;
  code: string;
  data: { columns: string[]; rows: Row[] };
  notes: { text: string; tone: 'ok' | 'bad' | 'warn' }[];
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-lg border border-fd-border bg-fd-background p-3">
      <p className="text-xs font-semibold">{title}</p>
      <p className="truncate font-mono text-[10px] text-fd-muted-foreground" title={code}>
        {code}
      </p>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[11px]">
          <thead>
            <tr>
              {data.columns.map((c) => (
                <th key={c} className="border-b border-fd-border px-1.5 py-1 text-left font-mono font-semibold whitespace-nowrap">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.rows.map((r, i) => (
              <tr key={i} className={cn(r['Source.Name']?.endsWith('.txt') && 'bg-red-500/10')}>
                {data.columns.map((c) => {
                  const v = r[c];
                  return (
                    <td
                      key={c}
                      className={cn(
                        'border-b border-fd-border/50 px-1.5 py-1 font-mono whitespace-nowrap',
                        v == null && 'text-fd-muted-foreground/60 italic',
                      )}
                    >
                      {v ?? 'null'}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="space-y-1">
        {notes.map((n) => (
          <div
            key={n.text}
            className={cn(
              'rounded px-2 py-1 text-[11px]',
              n.tone === 'ok' && 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
              n.tone === 'bad' && 'bg-red-500/15 text-red-700 dark:text-red-400',
              n.tone === 'warn' && 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
            )}
          >
            {n.text}
          </div>
        ))}
      </div>
    </div>
  );
}

export function CombineFilesDiagram() {
  const [newColumn, setNewColumn] = useState(false);
  const [renamed, setRenamed] = useState(false);
  const [stray, setStray] = useState(false);
  const [filtered, setFiltered] = useState(false);

  const files = buildFiles(newColumn, renamed, stray);
  const gen = generated(files, filtered);
  const hand = handWritten(files, filtered);
  const strayIn = stray && !filtered;

  const genNotes: { text: string; tone: 'ok' | 'bad' | 'warn' }[] = [];
  const handNotes: { text: string; tone: 'ok' | 'bad' | 'warn' }[] = [];
  if (newColumn) {
    genNotes.push({ text: 'Region is gone: the expand step only lists the sample file’s columns. No error.', tone: 'bad' });
    handNotes.push({ text: 'Region appears, null for the files that don’t have it.', tone: 'ok' });
  }
  if (renamed) {
    genNotes.push({ text: 'Feb’s Amount is null: its file calls it Sales Amount. No error.', tone: 'bad' });
    handNotes.push({ text: 'Amount and Sales Amount are two columns, each half null. Visible, so you can fix it.', tone: 'warn' });
  }
  if (strayIn) {
    const t = { text: 'read me.txt was parsed as a CSV too. Filter on Extension first.', tone: 'bad' as const };
    genNotes.push(t);
    handNotes.push(t);
  }
  if (genNotes.length === 0) genNotes.push({ text: 'Every file matches the sample. Both approaches agree.', tone: 'ok' });
  if (handNotes.length === 0) handNotes.push({ text: 'Every file matches the sample. Both approaches agree.', tone: 'ok' });

  return (
    <div id="combine-files-diagram" className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5">
      <p className="mb-1 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        What happens when a file doesn’t match
      </p>
      <p className="mb-3 text-xs text-fd-muted-foreground">
        A folder of monthly CSVs. <span className="font-mono">Sales Jan.csv</span> is the first file, so it&apos;s the
        sample. Change the folder and compare the two queries.
      </p>

      <div className="mb-3 flex flex-wrap gap-2">
        <Toggle on={newColumn} onChange={setNewColumn} label="March adds a Region column" />
        <Toggle on={renamed} onChange={setRenamed} label="Feb renames Amount" />
        <Toggle on={stray} onChange={setStray} label="Someone drops in read me.txt" />
        <Toggle on={filtered} onChange={setFiltered} label='Filter Extension = ".csv"' />
      </div>

      <div className="mb-3 flex flex-wrap gap-1.5">
        {files.map((f) => {
          const skipped = filtered && !f.name.endsWith('.csv');
          return (
            <span
              key={f.name}
              className={cn(
                'rounded border px-2 py-0.5 font-mono text-[10px]',
                skipped ? 'border-fd-border text-fd-muted-foreground/50 line-through' : 'border-fd-border bg-fd-background',
              )}
            >
              {f.name}: {f.columns.join(', ')}
            </span>
          );
        })}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <Result
          title="Combine Files button"
          code={`Table.ExpandTableColumn(..., "Transform File", {${files[0].columns.map((c) => `"${c}"`).join(', ')}})`}
          data={gen}
          notes={genNotes}
        />
        <Result title="Hand-written Table.Combine" code="Table.Combine(Parsed[Data])" data={hand} notes={handNotes} />
      </div>
    </div>
  );
}
