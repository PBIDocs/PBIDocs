import { cn } from '@/lib/cn';

// Who ends up with which semantic model permissions, and whether row-level security filters
// what they see. RLS doesn't apply to anyone with Write: workspace Admins, Members, Contributors.
type Perm = 'Read' | 'Build' | 'Reshare' | 'Write';
const PERMS: Perm[] = ['Read', 'Build', 'Reshare', 'Write'];

const PEOPLE: { who: string; via: string; perms: Perm[]; optional?: Perm[]; rls: boolean; badge?: string }[] = [
  { who: 'Admin or Member', via: 'Workspace role', perms: ['Read', 'Build', 'Reshare', 'Write'], rls: false, badge: '1' },
  { who: 'Contributor', via: 'Workspace role', perms: ['Read', 'Build', 'Write'], rls: false, badge: '1' },
  { who: 'Viewer', via: 'Workspace role', perms: ['Read'], rls: true },
  { who: 'App reader', via: 'App audience', perms: ['Read'], rls: true },
  { who: 'Report recipient', via: 'Share a report', perms: ['Read'], optional: ['Build', 'Reshare'], rls: true, badge: '2' },
  { who: 'Analyst', via: 'Model permission', perms: ['Read', 'Build'], rls: true, badge: '3' },
];

const BADGE: Record<string, string> = {
  '1': 'bg-red-500',
  '2': 'bg-sky-500',
  '3': 'bg-violet-500',
  '4': 'bg-amber-500',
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

export function SharingRlsDiagram() {
  return (
    <div id="sharing-rls-diagram" className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5">
      <p className="mb-1 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        Who gets which permissions, and who RLS filters
      </p>
      <p className="mb-3 text-xs text-fd-muted-foreground">
        Six people with access to the same report. The model has row-level security that limits each person to their
        own region. Permissions on the semantic model: Read, Build, Reshare (Sh), Write.
      </p>

      <div className="overflow-x-auto rounded-lg border border-fd-border bg-fd-background">
        <table className="w-full text-xs">
          <thead className="bg-fd-secondary/60 text-left">
            <tr>
              <th className="px-2 py-2 font-semibold">Person</th>
              {PERMS.map((p) => (
                <th key={p} className="px-1 py-2 text-center font-semibold" title={p}>
                  <span className="sm:hidden">{p === 'Reshare' ? 'Sh' : p[0]}</span>
                  <span className="hidden sm:inline">{p}</span>
                </th>
              ))}
              <th className="px-2 py-2 text-center font-semibold">
                <span className="sm:hidden">RLS?</span>
                <span className="hidden sm:inline">RLS filters them?</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {PEOPLE.map((p) => (
              <tr key={p.who} className={cn('border-t border-fd-border', !p.rls && 'bg-red-500/5')}>
                <td className="px-2 py-2">
                  <span className="flex items-center gap-1.5">
                    {p.badge ? <Badge n={p.badge} /> : <span className="inline-block size-5" />}
                    <span>
                      <span className="block font-semibold">{p.who}</span>
                      <span className="block text-[10px] text-fd-muted-foreground">{p.via}</span>
                    </span>
                  </span>
                </td>
                {PERMS.map((perm) => {
                  const has = p.perms.includes(perm);
                  const opt = p.optional?.includes(perm);
                  return (
                    <td key={perm} className="px-1 py-2 text-center">
                      {has ? (
                        <span className={cn('font-bold', perm === 'Write' ? 'text-red-600 dark:text-red-400' : 'text-fd-foreground')}>✓</span>
                      ) : opt ? (
                        <span className="text-[10px] text-sky-700 dark:text-sky-400" title="Only if the sharer ticks the box">
                          <span className="sm:hidden">opt.</span>
                          <span className="hidden sm:inline">if ticked</span>
                        </span>
                      ) : (
                        <span className="text-fd-muted-foreground/40">—</span>
                      )}
                    </td>
                  );
                })}
                <td className="px-2 py-2 text-center">
                  {p.rls ? (
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-semibold whitespace-nowrap text-emerald-700 dark:text-emerald-400">
                      Yes<span className="hidden sm:inline">, own region</span>
                    </span>
                  ) : (
                    <span className="rounded-full bg-red-500/15 px-2 py-0.5 font-semibold whitespace-nowrap text-red-700 dark:text-red-400">
                      No<span className="hidden sm:inline">, sees all</span>
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 space-y-2 text-xs">
        <div className="flex items-start gap-2">
          <Badge n="1" className="mt-0.5" />
          <p>
            <span className="font-semibold text-red-600 dark:text-red-400">Write skips row-level security</span> —
            Admins, Members, and Contributors all have Write on the workspace&apos;s models, so RLS doesn&apos;t filter
            them. Give people who should only see their own rows Viewer, an app, or a shared report.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="2" className="mt-0.5" />
          <p>
            <span className="font-semibold text-sky-600 dark:text-sky-400">Sharing a report grants Read on its model</span>{' '}
            — always, because the report can&apos;t show anything without it. Build and Reshare come only from the two
            checkboxes in the Share dialog.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="3" className="mt-0.5" />
          <p>
            <span className="font-semibold text-violet-600 dark:text-violet-400">Build isn&apos;t the security line</span>{' '}
            — leaving it off doesn&apos;t stop someone with Read reaching the model&apos;s data. RLS is what limits rows,
            and it applies to the analyst with Build just as it does to a Viewer.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="4" className="mt-0.5" />
          <p>
            <span className="font-semibold text-amber-600 dark:text-amber-400">Testing as yourself proves nothing</span>{' '}
            — the person setting up RLS is usually an Admin or Member and sees everything. Test with{' '}
            <span className="font-semibold">Test as role</span> on the model&apos;s security settings, or with a Viewer
            account.
          </p>
        </div>
      </div>
    </div>
  );
}
