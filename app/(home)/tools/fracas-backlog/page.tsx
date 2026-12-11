import type { Metadata } from 'next';
import Link from 'next/link';
import { FracasBacklog } from '@/components/tools/fracas-backlog';
import { ToolJsonLd } from '@/components/tool-json-ld';

export const metadata: Metadata = {
  title: 'FRACAS Backlog & Aging Calculator',
  description:
    'Paste failure reports with opened and closed dates to see reports opened and closed by month, the open backlog over time, aging buckets, the oldest open reports, time to close next to open age, and the DAX for Power BI.',
  alternates: {
    canonical: '/tools/fracas-backlog',
  },
};

export default function FracasBacklogPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-16 sm:py-24">
      <ToolJsonLd href="/tools/fracas-backlog" />
      <h1 className="mb-3 text-4xl font-bold tracking-tight">FRACAS Backlog</h1>
      <p className="mb-10 max-w-3xl text-lg text-fd-muted-foreground">
        Paste your failure reports with the dates they opened and closed, and see whether they&apos;re closing as fast
        as they arrive, which ones are aging, and how long corrective actions really take. Then take the same measures
        into Power BI as DAX.
      </p>

      <FracasBacklog />

      <div className="mt-14 max-w-3xl space-y-3 border-t border-fd-border pt-8 text-sm text-fd-muted-foreground">
        <p>
          Free, with no sign-in and no request limit. Everything runs in your browser, and nothing you paste is sent
          anywhere.
        </p>
        <p>
          <strong className="text-fd-foreground">How it&apos;s counted.</strong> A report is open at a date if it opened
          on or before that date and hadn&apos;t closed by it. Age is the number of days from opened to the status date.
          Mean days to close can only count reports that have closed, which is why it sits next to the age of the open
          ones: an average over closed reports improves when the hard problems stay open.
        </p>
        <p>
          See{' '}
          <Link href="/docs/dax-patterns/fracas" className="text-fd-primary hover:underline">
            FRACAS: Open Failure Reports, Aging &amp; Closure
          </Link>{' '}
          for each measure and the mistakes to avoid. For what the corrective actions are meant to achieve, try the{' '}
          <Link href="/tools/reliability-growth-calculator" className="text-fd-primary hover:underline">
            Reliability Growth Calculator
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
