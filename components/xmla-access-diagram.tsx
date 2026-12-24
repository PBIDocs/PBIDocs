'use client';

import { useState } from 'react';
import { Check, Lock, TriangleAlert } from 'lucide-react';
import { cn } from '@/lib/cn';

// What each kind of XMLA work needs, from Microsoft's XMLA endpoint documentation:
// read-only is the capacity default; queries need Build permission; metadata changes,
// deployments, and table/partition refreshes need Read Write plus Contributor or above.

interface Action {
  what: string;
  tools: string;
  needs: 'Build' | 'Contributor+';
  write: boolean;
}

const ACTIONS: Action[] = [
  { what: 'Run DAX or MDX queries', tools: 'DAX Studio, Excel, Report Builder', needs: 'Build', write: false },
  { what: 'Read metadata, trace events', tools: 'SSMS, SQL Server Profiler', needs: 'Build', write: false },
  { what: 'Edit measures, roles, calculation groups', tools: 'Tabular Editor', needs: 'Contributor+', write: true },
  { what: 'Deploy a model or only the differences', tools: 'Visual Studio, ALM Toolkit', needs: 'Contributor+', write: true },
  { what: 'Refresh one table or partition', tools: 'SSMS, PowerShell', needs: 'Contributor+', write: true },
];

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

export function XmlaAccessDiagram() {
  const [readWrite, setReadWrite] = useState(false);

  return (
    <div id="xmla-access-diagram" className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5">
      <p className="mb-1 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        What the capacity&apos;s XMLA setting allows
      </p>
      <p className="mb-3 text-xs text-fd-muted-foreground">
        Switch the setting and watch which actions open up. Each one still needs the permission shown.
      </p>

      <div className="mb-3 flex flex-wrap items-center gap-3">
        <span className="text-xs text-fd-muted-foreground">XMLA Endpoint</span>
        <div className="inline-flex rounded-full border border-fd-border p-1 text-xs">
          {(['Read Only', 'Read Write'] as const).map((label, i) => (
            <button
              key={label}
              type="button"
              aria-pressed={readWrite === (i === 1)}
              onClick={() => setReadWrite(i === 1)}
              className={cn(
                'rounded-full px-3 py-1 font-medium transition-colors',
                readWrite === (i === 1)
                  ? 'bg-fd-primary text-fd-primary-foreground'
                  : 'text-fd-muted-foreground hover:text-fd-foreground',
              )}
            >
              {label}
              {i === 0 && ' (default)'}
            </button>
          ))}
        </div>
        <Badge n="1" className="bg-fd-primary" />
      </div>

      <div className="overflow-x-auto rounded-lg border border-fd-border bg-fd-background">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-fd-secondary/50 text-xs text-fd-muted-foreground uppercase">
              <th className="px-3 py-2 text-left">Action</th>
              <th className="px-3 py-2 text-left">Needs</th>
              <th className="px-3 py-2 text-left">Allowed?</th>
            </tr>
          </thead>
          <tbody>
            {ACTIONS.map((a, i) => {
              const allowed = !a.write || readWrite;
              const firstOfKind = ACTIONS.findIndex((x) => x.needs === a.needs) === i;
              return (
                <tr key={a.what} className={cn('border-t border-fd-border', !allowed && 'opacity-55')}>
                  <td className="px-3 py-2">
                    <span className="block">{a.what}</span>
                    <span className="block text-xs text-fd-muted-foreground">{a.tools}</span>
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                      {a.needs === 'Build' ? 'Build permission' : 'Contributor or above'}
                      {firstOfKind && (
                        <Badge n={a.needs === 'Build' ? '2' : '3'} className={a.needs === 'Build' ? 'bg-sky-500' : 'bg-violet-500'} />
                      )}
                    </span>
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    {allowed ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        <Check className="size-3.5" /> Yes
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-fd-muted-foreground">
                        <Lock className="size-3.5" /> Needs Read Write
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div
        className={cn(
          'mt-3 flex items-start gap-2 rounded-lg border p-3 text-xs transition-colors',
          readWrite ? 'border-amber-500/50 bg-amber-500/10' : 'border-fd-border bg-fd-background text-fd-muted-foreground',
        )}
      >
        <Badge n="4" className="mt-0.5 bg-amber-500" />
        {readWrite ? (
          <p>
            <TriangleAlert className="mr-1 inline size-3.5 text-amber-600 dark:text-amber-400" />
            <strong>The first write changes the model for good.</strong> A model authored in Power BI Desktop and then
            changed through XMLA can no longer be downloaded as a .pbix. Keep the original
            file, or the PBIP project in Git, before you save.
          </p>
        ) : (
          <p>
            Nothing here can change the model, so the .pbix stays downloadable. People with only Build permission see the
            model the way a report reader does: row-level security applies.
          </p>
        )}
      </div>

      <div className="mt-4 space-y-2 text-xs">
        <div className="flex items-start gap-2">
          <Badge n="1" className="mt-0.5 bg-fd-primary" />
          <p>
            <strong>Read Only</strong> is the default, set per capacity (or for PPU) by an admin. Switching it applies to
            every workspace on that capacity.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="2" className="mt-0.5 bg-sky-500" />
          <p>
            <strong>Build</strong> permission on the model is enough to query it, even when the model has roles.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="3" className="mt-0.5 bg-violet-500" />
          <p>
            <strong>Contributor, Member, or Admin</strong> in the workspace is the equivalent of an Analysis Services
            database admin, and is required for every write.
          </p>
        </div>
      </div>
    </div>
  );
}
