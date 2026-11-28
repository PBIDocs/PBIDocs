import Link from 'next/link';
import { cn } from '@/lib/cn';

// One report page with a slicer on DimStore[Region] = West, and what each visual shows.
// Model: DimStore -> FactSales <- DimProduct, both relationships single direction.
// Sales in $K: West 67 (Road Bike 30, Mountain Bike 15, Helmet 8, Jersey 14), East 58, all 125.
// 5 products exist; Lock sold only in the East, so 4 were sold in the West.
const VISUALS = [
  {
    title: 'Total Sales card',
    dax: 'SUM(FactSales[SalesAmount])',
    shows: '$67K',
    filtered: true,
    why: 'The slicer filters DimStore, and the relationship carries it to FactSales.',
  },
  {
    title: 'Sales by Category chart',
    dax: 'Edit interactions: None',
    shows: '$125K',
    filtered: false,
    why: 'The interaction from the slicer to this visual is switched off, so it ignores the slicer.',
  },
  {
    title: 'Products card',
    dax: 'COUNTROWS(DimProduct)',
    shows: '5',
    filtered: false,
    why: 'Filters flow from DimStore to FactSales, but not on up to DimProduct. Count products through the fact table instead: DISTINCTCOUNT(FactSales[ProductKey]) shows 4.',
    linkTo: { href: '/docs/modeling/relationships', label: 'Relationships' },
  },
  {
    title: '% of All Regions card',
    dax: 'DIVIDE([Total Sales], CALCULATE([Total Sales], ALL(DimStore[Region])))',
    shows: '54%',
    filtered: true,
    partly: true,
    why: 'Only the numerator is filtered, on purpose: the denominator removes the Region filter, so it reads $67K of $125K.',
    linkTo: { href: '/docs/dax-patterns/totals', label: 'Totals' },
  },
  {
    title: 'Page 2, any visual',
    dax: 'Sync slicers: Sync ✓, Visible ✗',
    shows: '$67K',
    filtered: true,
    why: 'A synced slicer filters page 2 even though it isn’t shown there, which is confusing unless the page says so.',
  },
] as const;

export function SlicerReachDiagram() {
  return (
    <div id="slicer-reach-diagram" className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5">
      <p className="mb-1 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        Which visuals does a slicer reach?
      </p>
      <p className="mb-3 text-xs text-fd-muted-foreground">
        One slicer,{' '}
        <span className="rounded border border-amber-500/40 bg-amber-500/10 px-1 font-mono">
          DimStore[Region] = West
        </span>
        , on a model where DimStore and DimProduct both filter FactSales in a single direction. West sales are $67K
        of $125K.
      </p>

      <div className="grid gap-2 sm:grid-cols-2">
        {VISUALS.map((v, i) => (
          <div
            key={v.title}
            className={cn(
              'flex flex-col gap-1.5 rounded-lg border bg-fd-background p-3',
              v.filtered ? 'border-emerald-500/40' : 'border-red-500/40',
              i === VISUALS.length - 1 && 'sm:col-span-2',
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold">{v.title}</p>
              <span
                className={cn(
                  'shrink-0 rounded px-1.5 py-0.5 text-[11px] font-semibold',
                  v.filtered
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-red-500/15 text-red-700 dark:text-red-300',
                )}
              >
                {v.filtered ? ('partly' in v ? '✓ partly' : '✓ filtered') : '✗ not filtered'}
              </span>
            </div>
            <p className="font-mono text-[11px] break-words text-fd-muted-foreground">{v.dax}</p>
            <p
              className={cn(
                'font-mono text-xl font-bold',
                v.filtered ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400',
              )}
            >
              {v.shows}
            </p>
            <p className="text-xs text-fd-muted-foreground">
              {v.why}
              {'linkTo' in v && (
                <>
                  {' '}
                  <Link href={v.linkTo.href} className="text-fd-primary hover:underline">
                    {v.linkTo.label} →
                  </Link>
                </>
              )}
            </p>
          </div>
        ))}
      </div>

      <p className="mt-3 text-xs text-fd-muted-foreground">
        When a slicer seems to do nothing, check in this order: the visual&apos;s interaction (
        <span className="font-semibold text-fd-foreground">Format &gt; Edit interactions</span>), whether the
        relationship path runs from the slicer&apos;s table to the visual&apos;s data, and whether the measure removes
        the filter with ALL or REMOVEFILTERS.
      </p>
    </div>
  );
}
