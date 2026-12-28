import type { Metadata } from 'next';
import Link from 'next/link';
import { MFunctionReference } from '@/components/m-function-reference';
import { M_FUNCTIONS } from '@/lib/m-function-reference';
import { gitConfig } from '@/lib/shared';
import { HeroDotGrid } from '@/components/hero-dot-grid';

const functionCount = M_FUNCTIONS.length;
const categoryCount = new Set(M_FUNCTIONS.map((f) => f.category)).size;
const pageCount = new Set(M_FUNCTIONS.map((f) => f.href.split('#')[0])).size;

export const metadata: Metadata = {
  title: 'Power Query M Function Reference: Syntax, Examples & Gotchas',
  description: `Search ${functionCount} Power Query M functions by name or purpose, from Table.SelectRows and Table.Group to Text.Split and List.Generate. Each links to a page with syntax, worked examples, and the behavior that catches people out.`,
  alternates: {
    canonical: '/m-functions',
  },
};

export default function MFunctionsPage() {
  const requestUrl = `https://github.com/${gitConfig.user}/${gitConfig.repo}/issues/new?title=`;
  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <HeroDotGrid height={700} />
      </div>
      <div className="mx-auto w-full max-w-6xl px-6 py-16 sm:py-24">
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Power Query M <span className="text-fd-primary">Function Reference</span>
          </h1>
          <p className="mt-4 text-lg text-fd-muted-foreground">
            Every function here has a PBIDocs page: syntax, worked examples, and the behavior that catches people
            out, such as case-sensitive matching and rounding to even. Search by name, or by what you&apos;re trying
            to do.
          </p>
          <dl className="mt-8 flex justify-center gap-10 sm:gap-16">
            {[
              [functionCount, 'functions'],
              [categoryCount, 'categories'],
              [pageCount, 'in-depth pages'],
            ].map(([n, label]) => (
              <div key={label}>
                <dt className="sr-only">{label}</dt>
                <dd className="font-mono text-3xl text-fd-primary">{n}</dd>
                <dd className="text-sm text-fd-muted-foreground">{label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <MFunctionReference requestUrl={requestUrl} />

        <div className="mx-auto mt-16 max-w-3xl space-y-3 border-t border-fd-border pt-8 text-sm text-fd-muted-foreground">
          <p>
            New to M? Start with the{' '}
            <Link href="/docs/power-query/m-language" className="text-fd-primary hover:underline">
              M language
            </Link>{' '}
            basics, then{' '}
            <Link href="/docs/power-query/custom-functions" className="text-fd-primary hover:underline">
              custom functions
            </Link>{' '}
            and{' '}
            <Link href="/docs/power-query/query-folding" className="text-fd-primary hover:underline">
              query folding
            </Link>
            , which decide how fast every step on this page runs.
          </p>
          <p>
            Writing DAX instead? The{' '}
            <Link href="/dax-functions" className="text-fd-primary hover:underline">
              DAX Function Reference
            </Link>{' '}
            works the same way. A refresh error? Paste it into{' '}
            <Link href="/errors" className="text-fd-primary hover:underline">
              Power BI Error Messages
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
