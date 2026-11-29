import { cn } from '@/lib/cn';

// A Chart view / Table view toggle built from two bookmarks, both saved while the Region
// slicer was on West. The reader then picks East and clicks "Table view". What the page
// does next depends on the bookmark's Data option (Microsoft's bookmarks documentation:
// Data "captures filter and slicer states"; Display "captures visual visibility and spotlight").

function Slicer({ value, changed }: { value: string; changed?: 'reset' | 'kept' }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="text-fd-muted-foreground">Region</span>
      {['West', 'East'].map((r) => (
        <span
          key={r}
          className={cn(
            'rounded border px-2 py-0.5 font-medium',
            r === value ? 'border-fd-primary bg-fd-primary/15 text-fd-primary' : 'border-fd-border text-fd-muted-foreground',
          )}
        >
          {r}
        </span>
      ))}
      {changed === 'reset' && (
        <span className="rounded bg-red-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-red-700 dark:text-red-300">
          reset!
        </span>
      )}
      {changed === 'kept' && (
        <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
          kept
        </span>
      )}
    </div>
  );
}

function MiniTable({ region }: { region: string }) {
  const rows = region === 'West' ? [['Bikes', '$45K'], ['Gear', '$12K'], ['Apparel', '$10K']] : [['Bikes', '$45K'], ['Gear', '$8K'], ['Apparel', '$5K']];
  return (
    <div className="rounded border border-fd-border text-[11px]">
      <div className="border-b border-fd-border px-2 py-1 font-semibold text-fd-muted-foreground">Table view · {region}</div>
      {rows.map(([c, v]) => (
        <div key={c} className="flex justify-between px-2 py-0.5 font-mono">
          <span className="font-sans">{c}</span>
          <span>{v}</span>
        </div>
      ))}
    </div>
  );
}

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

const OPTIONS = [
  { name: 'Data', saves: 'Filters, slicers (type and selection), cross-highlighting, sort order, drill location', dot: 'bg-red-500' },
  { name: 'Display', saves: 'Which visuals are visible (Selection pane), spotlight and focus mode', dot: 'bg-sky-500' },
  { name: 'Current page', saves: 'Which page to go to; off means "apply to whatever page I\'m on"', dot: 'bg-violet-500' },
] as const;

export function BookmarkDataDiagram() {
  return (
    <div id="bookmark-data-diagram" className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5">
      <p className="mb-1 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        Anatomy of a view-toggle bookmark
      </p>
      <p className="mb-3 text-xs text-fd-muted-foreground">
        Two buttons, <span className="font-semibold text-fd-foreground">Chart view</span> and{' '}
        <span className="font-semibold text-fd-foreground">Table view</span>, each linked to a bookmark that shows one
        visual and hides the other. Both bookmarks were saved while the slicer was on West.
      </p>

      <div className="rounded-lg border border-fd-border bg-fd-background p-3">
        <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold">
          <Badge n="1" className="bg-fd-primary" />
          The reader picks East, then clicks Table view
        </p>
        <Slicer value="East" />
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-red-500/40 bg-fd-background p-3">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-red-700 dark:text-red-300">
            <Badge n="2" className="bg-red-500" />
            Bookmark saved with Data on
          </p>
          <div className="space-y-2">
            <Slicer value="West" changed="reset" />
            <MiniTable region="West" />
          </div>
          <p className="mt-2 text-xs text-fd-muted-foreground">
            The table appears, but the slicer jumps back to West, the state it was saved in. The reader&apos;s choice is
            gone, and the numbers quietly belong to the wrong region.
          </p>
        </div>
        <div className="rounded-lg border border-emerald-500/40 bg-fd-background p-3">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            <Badge n="3" className="bg-emerald-500" />
            Bookmark saved with Data off
          </p>
          <div className="space-y-2">
            <Slicer value="East" changed="kept" />
            <MiniTable region="East" />
          </div>
          <p className="mt-2 text-xs text-fd-muted-foreground">
            Only the Display part applies: the table appears, the chart hides, and the slicer stays on East.
          </p>
        </div>
      </div>

      <div className="mt-3 rounded-lg border border-fd-border bg-fd-background p-3">
        <p className="mb-2 text-xs text-fd-muted-foreground">
          What each option saves (<span className="font-semibold text-fd-foreground">More options (…)</span> next to
          the bookmark):
        </p>
        <div className="space-y-1.5">
          {OPTIONS.map((o) => (
            <div key={o.name} className="flex items-start gap-2 text-xs">
              <span className={cn('mt-1 size-2 shrink-0 rounded-full', o.dot)} />
              <p>
                <span className="font-semibold">{o.name}</span>
                <span className="text-fd-muted-foreground"> — {o.saves}</span>
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 space-y-2 text-xs">
        <div className="flex items-start gap-2">
          <Badge n="✓" className="mt-0.5 bg-fd-primary" />
          <p>
            For show/hide and view toggles, turn <strong>Data</strong> off and keep <strong>Display</strong> on, as
            Microsoft&apos;s documentation recommends. Use <strong>Selected visuals</strong> instead of All visuals when
            a bookmark should only touch part of the page. Keep Data on only for bookmarks whose job is to apply a saved
            filter set, such as &quot;Q4, West only&quot;.
          </p>
        </div>
      </div>
    </div>
  );
}
