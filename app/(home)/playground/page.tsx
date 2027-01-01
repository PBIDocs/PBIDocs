import type { Metadata } from 'next';
import Link from 'next/link';
import { FlaskConical } from 'lucide-react';
import { PlaygroundBrowser } from '@/components/playground-browser';
import { daxPlaygrounds, powerQueryPlaygrounds } from '@/lib/playground-entries';

export const metadata: Metadata = {
  title: 'Interactive Examples',
  description:
    'Every live, editable example on PBIDocs in one place — edit real DAX and Power Query M formulas and see the actual result recalculate, right on the page.',
  alternates: {
    canonical: '/playground',
  },
};

export default function PlaygroundIndexPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16 sm:py-24">
      <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-fd-primary/10 px-3 py-1 text-xs font-semibold text-fd-primary">
        <FlaskConical className="size-3.5" />
        Interactive Examples
      </span>
      <h1 className="mb-3 text-4xl font-bold tracking-tight">Stop reading examples. Try them.</h1>
      <p className="mb-12 text-lg text-fd-muted-foreground">
        Most Power BI references show you a formula and a result and leave it at that. On the
        function pages below, you can edit the numbers yourself and watch the actual result
        recalculate — right on the page, no Excel, no upload, unlimited use.
      </p>

      <PlaygroundBrowser dax={daxPlaygrounds} powerQuery={powerQueryPlaygrounds} />

      <p className="mt-12 text-sm text-fd-muted-foreground">
        More on the way — see the{' '}
        <Link href="/changelog" className="text-fd-primary hover:underline">
          changelog
        </Link>{' '}
        for what&apos;s new, test yourself with the{' '}
        <Link href="/dax-practice" className="text-fd-primary hover:underline">
          DAX practice exercises
        </Link>
        , or browse the full{' '}
        <Link href="/docs" className="text-fd-primary hover:underline">
          documentation
        </Link>
        .
      </p>
    </div>
  );
}
