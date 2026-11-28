import { cn } from '@/lib/cn';

// What a deployment carries from stage to stage, per Microsoft's "Understand the deployment
// process" and "Create deployment rules" pages: some properties are copied, data sources and
// parameters are copied but can be overridden by a rule, and some are never copied.
type Kind = 'copied' | 'rule' | 'kept';

const STAGES = ['Development', 'Test', 'Production'] as const;
const SHORT: Record<(typeof STAGES)[number], string> = { Development: 'Dev', Test: 'Test', Production: 'Prod' };

const ROWS: { label: string; kind: Kind; values: [string, string, string]; note?: string }[] = [
  { label: 'Report pages & visuals', kind: 'copied', values: ['v2 layout', 'v2 layout', 'v2 layout'] },
  { label: 'Model metadata (tables, measures, relationships)', kind: 'copied', values: ['v2 model', 'v2 model', 'v2 model'] },
  { label: 'Data source', kind: 'rule', values: ['sql-dev', 'sql-test', 'sql-prod'] },
  { label: 'Parameters', kind: 'rule', values: ['Env = "Dev"', 'Env = "Test"', 'Env = "Prod"'] },
  { label: 'Data', kind: 'kept', values: ['own refresh', 'own refresh', 'own refresh'] },
  { label: 'Data source credentials', kind: 'kept', values: ['set per stage', 'set per stage', 'set per stage'] },
  { label: 'Refresh schedule', kind: 'kept', values: ['none', '7:00', '6:00, 12:00'] },
  { label: 'RLS role members', kind: 'kept', values: ['developers', 'testers', 'sales managers'] },
  { label: 'Workspace access & app', kind: 'kept', values: ['team', 'team + testers', 'whole org (app)'] },
];

const KIND = {
  copied: {
    badge: '1',
    title: 'Copied',
    dot: 'bg-sky-500',
    cell: 'bg-sky-500/10',
    text: 'text-sky-600 dark:text-sky-400',
  },
  rule: {
    badge: '2',
    title: 'Copied, then overridden by a rule',
    dot: 'bg-violet-500',
    cell: 'bg-violet-500/10',
    text: 'text-violet-600 dark:text-violet-400',
  },
  kept: {
    badge: '3',
    title: 'Never copied',
    dot: 'bg-amber-500',
    cell: 'bg-amber-500/10',
    text: 'text-amber-600 dark:text-amber-400',
  },
} as const;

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

export function DeploymentPipelineDiagram() {
  return (
    <div id="deployment-diagram" className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5">
      <p className="mb-1 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        Anatomy of a deployment
      </p>
      <p className="mb-3 text-xs text-fd-muted-foreground">
        A Sales semantic model and report, after v2 has been deployed from Development through to Production. Each row
        is one property, as it ends up in each stage&apos;s workspace.
      </p>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="text-xs text-fd-muted-foreground">
              <th className="px-1.5 py-2 text-left sm:px-3">Property</th>
              {STAGES.map((s, i) => (
                <th key={s} className="px-1.5 py-2 text-left sm:px-3">
                  <span className="sm:hidden">{SHORT[s]}</span>
                  <span className="hidden sm:inline">{s}</span>
                  {i < STAGES.length - 1 && <span className="ml-1 text-fd-muted-foreground/60">→</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => {
              const k = KIND[r.kind];
              return (
                <tr key={r.label} className="border-t border-fd-border">
                  <td className="px-1.5 py-2 sm:px-3">
                    <span className="inline-flex items-start gap-1.5">
                      <Badge n={k.badge} className={cn('mt-0.5 size-4 text-[10px]', k.dot)} />
                      <span>{r.label}</span>
                    </span>
                  </td>
                  {r.values.map((v, i) => (
                    <td key={i} className={cn('px-1.5 py-2 font-mono text-[11px] sm:px-3 sm:text-xs', k.cell)}>
                      {v}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-4 space-y-2 text-xs">
        <div className="flex items-start gap-2">
          <Badge n="1" className="mt-0.5 bg-sky-500" />
          <p>
            <span className={cn('font-semibold', KIND.copied.text)}>Copied</span> — the definition: report pages and
            visuals, and the model&apos;s metadata. Deploying overwrites these in the next stage, which is why a fix
            made directly in Production disappears at the next deployment.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="2" className="mt-0.5 bg-violet-500" />
          <p>
            <span className={cn('font-semibold', KIND.rule.text)}>Overridden by a rule</span> — data sources and
            parameters are copied too, so without a rule, Production would point at <span className="font-mono">sql-dev</span>.
            A rule is set on the item in the target stage (Test or Production, never Development), by the item&apos;s
            owner, and only takes effect at the <strong>next</strong> deployment.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="3" className="mt-0.5 bg-amber-500" />
          <p>
            <span className={cn('font-semibold', KIND.kept.text)}>Never copied</span> — data never moves between
            stages: each stage refreshes from its own source. Credentials, the refresh schedule, RLS role members,
            access, and the app stay as each stage had them. On the first deployment to an empty stage, that means
            setting credentials, refreshing, and scheduling there before anyone uses it.
          </p>
        </div>
      </div>
    </div>
  );
}
