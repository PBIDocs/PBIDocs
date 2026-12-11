import { cn } from '@/lib/cn';

const BADGE: Record<string, string> = {
  '1': 'bg-sky-500',
  '2': 'bg-red-500',
  '3': 'bg-emerald-500',
  '4': 'bg-violet-500',
};

function Badge({ n, className }: { n: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] leading-snug font-bold text-white',
        BADGE[n],
        className,
      )}
    >
      {n}
    </span>
  );
}

function Item({ name, kind, draft }: { name: string; kind: string; draft?: boolean }) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-2 rounded border px-2 py-1.5 text-xs',
        draft ? 'border-dashed border-amber-500/60 bg-amber-500/5' : 'border-fd-border bg-fd-background',
      )}
    >
      <span className="min-w-0 truncate font-medium">{name}</span>
      <span className={cn('shrink-0 text-[10px]', draft ? 'text-amber-700 dark:text-amber-400' : 'text-fd-muted-foreground')}>{kind}</span>
    </div>
  );
}

export function WorkspaceAppDiagram() {
  return (
    <div id="workspace-app-diagram" className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5">
      <p className="mb-1 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        Workspace for builders, app for readers
      </p>
      <p className="mb-4 text-xs text-fd-muted-foreground">
        A Sales workspace with a finished report, a redesign in progress, and the model behind both. Two ways to give 200
        sales reps access.
      </p>

      <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr] md:items-start">
        <div className="rounded-lg border border-sky-500/50 p-3">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-sky-400">
            <Badge n="1" /> Sales workspace
          </p>
          <div className="space-y-1.5">
            <Item name="Sales Overview" kind="report" />
            <Item name="Sales Overview v2" kind="draft report" draft />
            <Item name="Sales" kind="semantic model" />
          </div>
          <p className="mt-2 text-[11px] leading-snug text-fd-muted-foreground">Builders: Admins, Members, Contributors</p>
          <div className="mt-3 rounded border border-red-500/50 bg-red-500/5 p-2 text-[11px] leading-snug">
            <p className="flex items-center gap-1.5 font-semibold text-red-700 dark:text-red-400">
              <Badge n="2" /> 200 reps added as Viewers
            </p>
            <p className="mt-1 text-fd-muted-foreground">
              They see every item, the half-finished v2 included, and every change the moment it&apos;s saved.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-center gap-1 text-center text-xs text-fd-muted-foreground md:flex-col md:pt-16">
          <span className="font-semibold text-fd-foreground">Publish app</span>
          <span className="md:hidden">↓</span>
          <span className="hidden md:inline">→</span>
          <span className="text-[10px]">choose what&apos;s in it</span>
        </div>

        <div className="rounded-lg border border-emerald-500/50 p-3">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            <Badge n="3" /> Sales app
          </p>
          <div className="space-y-1.5">
            <Item name="Sales Overview" kind="report" />
          </div>
          <div className="mt-3 space-y-1.5">
            <p className="flex items-center gap-1.5 text-[11px] leading-snug font-semibold">
              <Badge n="4" /> Audiences
            </p>
            <div className="rounded border border-fd-border bg-fd-background px-2 py-1.5 text-[11px] leading-snug">
              <span className="font-semibold">All sales reps</span>{' '}
              <span className="text-fd-muted-foreground">(security group): Sales Overview</span>
            </div>
            <div className="rounded border border-fd-border bg-fd-background px-2 py-1.5 text-[11px] leading-snug">
              <span className="font-semibold">Sales managers</span>{' '}
              <span className="text-fd-muted-foreground">(security group): Sales Overview, plus any report hidden from the other audience</span>
            </div>
          </div>
          <p className="mt-2 text-[11px] leading-snug text-fd-muted-foreground">
            Readers see only what&apos;s in the app, and v2 stays hidden until the app is updated with it.
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-2 text-xs">
        <div className="flex items-start gap-2">
          <Badge n="1" className="mt-0.5" />
          <p>
            <span className="font-semibold text-sky-600 dark:text-sky-400">The workspace is the workshop</span> — drafts,
            test copies, and the model sit side by side, and the people who build them have Admin, Member, or Contributor.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="2" className="mt-0.5" />
          <p>
            <span className="font-semibold text-red-600 dark:text-red-400">Viewers see the whole workshop</span> — fine
            for a few colleagues reviewing work, wrong for a sales team that should only see finished reports.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="3" className="mt-0.5" />
          <p>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">An app is the shop window</span> — you
            choose which reports go in, and readers see that selection until you update the app, so work in progress never
            reaches them.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="4" className="mt-0.5" />
          <p>
            <span className="font-semibold text-violet-600 dark:text-violet-400">Audiences and groups</span> — one app can
            show different content to different audiences. Grant access to security groups rather than people, so joiners
            and leavers are handled in one place.
          </p>
        </div>
      </div>
    </div>
  );
}
