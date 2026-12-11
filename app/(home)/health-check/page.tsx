import type { Metadata } from 'next';
import Link from 'next/link';
import { ModelHealthCheck } from '@/components/tools/model-health-check';
import { ToolJsonLd } from '@/components/tool-json-ld';

export const metadata: Metadata = {
  title: 'Free Power BI Model Health Check',
  description:
    "Drop in a .vpax file from DAX Studio and see what's making your Power BI numbers wrong and your model slow: unmatched relationship keys, auto date/time tables, unused columns, risky DAX patterns. Free, and your file never leaves your browser.",
  alternates: {
    canonical: '/health-check',
  },
};

export default function HealthCheckPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-16 sm:py-24">
      <ToolJsonLd href="/health-check" />
      <span className="mb-4 inline-block rounded-full bg-fd-primary/10 px-3 py-1 text-xs font-semibold text-fd-primary">
        Free · no sign-up needed for the report
      </span>
      <h1 className="mb-3 text-4xl font-bold tracking-tight">Power BI Model Health Check</h1>
      <p className="mb-10 max-w-2xl text-lg text-fd-muted-foreground">
        Find what&apos;s making your numbers wrong and your model slow, in under a minute. Your file is read in your
        browser and never uploaded.
      </p>

      <ModelHealthCheck />

      <div className="mt-14 space-y-3 border-t border-fd-border pt-8 text-sm text-fd-muted-foreground">
        <p>
          <strong className="text-fd-foreground">What it checks:</strong> relationships whose keys don&apos;t match
          (rows that land in Blank and totals that don&apos;t add up), two-way and many-to-many relationships, tables
          with no relationships, auto date/time tables, columns nothing uses, date/time columns that store the time
          part, near-unique columns, calculated columns on big tables, measures that divide with / or use IFERROR,
          ALL(Table) and FILTER(Table) inside CALCULATE, and measures without descriptions or display folders.
        </p>
        <p>
          <strong className="text-fd-foreground">What leaves your browser:</strong> nothing, unless you run the AI
          review. Then only the model&apos;s statistics, the findings&apos; titles and your measure names and formulas
          are sent. A .vpax never contains table rows.
        </p>
        <p>
          The sample model is the Contoso test file from SQLBI&apos;s{' '}
          <a
            href="https://github.com/sql-bi/VertiPaq-Analyzer"
            target="_blank"
            rel="noopener"
            className="text-fd-primary hover:underline"
          >
            VertiPaq Analyzer
          </a>{' '}
          (MIT licence). DAX Studio and VertiPaq Analyzer are not affiliated with PBIDocs. Fixing what it found? Start
          with{' '}
          <Link href="/docs/modeling/introduction" className="text-fd-primary hover:underline">
            data modeling
          </Link>
          , or browse all the{' '}
          <Link href="/tools" className="text-fd-primary hover:underline">
            Power BI tools
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
