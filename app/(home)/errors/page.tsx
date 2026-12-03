import type { Metadata } from 'next';
import Link from 'next/link';
import { ErrorFinder } from '@/components/error-finder';
import { AREAS, ERROR_GUIDES } from '@/lib/error-guides';

const errorCount = ERROR_GUIDES.filter((g) => !g.symptom).length;
const symptomCount = ERROR_GUIDES.length - errorCount;

export const metadata: Metadata = {
  title: 'Power BI Error Messages: Find the Fix',
  description: `Paste a Power BI, DAX, or Power Query error message and go straight to the fix. ${errorCount} error guides and ${symptomCount} common problems, grouped by where they appear: DAX formulas, Power Query, refresh and the service, and the model and visuals.`,
  alternates: {
    canonical: '/errors',
  },
};

export default function ErrorsPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-16 sm:py-24">
      <h1 className="mb-3 text-4xl font-bold tracking-tight">Power BI Error Messages</h1>
      <p className="mb-10 max-w-3xl text-lg text-fd-muted-foreground">
        Paste the error you got and go straight to what causes it and how to fix it. {errorCount} error messages and{' '}
        {symptomCount} common problems without one, each with its causes and the fix for each.
      </p>

      <ErrorFinder />

      <nav aria-label="Error areas" className="mt-14 flex flex-wrap gap-2 text-sm">
        {AREAS.map((a) => (
          <a
            key={a.id}
            href={`#${a.id}`}
            className="rounded-full border border-fd-border px-3 py-1 text-fd-muted-foreground transition-colors hover:text-fd-foreground"
          >
            {a.title}
          </a>
        ))}
      </nav>

      <div className="mt-8 flex flex-col gap-12">
        {AREAS.map((area) => {
          const guides = ERROR_GUIDES.filter((g) => g.area === area.id);
          return (
            <section key={area.id} id={area.id} className="scroll-mt-24">
              <h2 className="text-2xl font-semibold tracking-tight">{area.title}</h2>
              <p className="mt-1 mb-4 text-sm text-fd-muted-foreground">{area.description}</p>
              <ul className="divide-y divide-fd-border rounded-xl border border-fd-border">
                {guides.map((g) => (
                  <li key={g.slug}>
                    <Link
                      href={`/blog/${g.slug}`}
                      className="flex flex-col gap-1 px-4 py-3 transition-colors hover:bg-fd-accent/40"
                    >
                      <span className="flex flex-wrap items-center gap-2 font-medium">
                        {g.title}
                        {g.symptom && (
                          <span className="rounded-full bg-fd-secondary px-2 py-0.5 text-[0.65rem] font-semibold text-fd-muted-foreground">
                            Problem, no error message
                          </span>
                        )}
                      </span>
                      <span className="line-clamp-1 font-mono text-xs text-fd-muted-foreground">{g.message}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      <div className="mt-14 max-w-3xl space-y-3 border-t border-fd-border pt-8 text-sm text-fd-muted-foreground">
        <p>
          Error text varies a little between versions of Power BI Desktop and the service, and Power BI often wraps one
          error inside another, such as <span className="font-mono">OLE DB or ODBC error: [DataSource.Error] ...</span>.
          If the first match isn&apos;t right, paste just the innermost part of the message.
        </p>
        <p>
          For a DAX formula that won&apos;t save, the{' '}
          <Link href="/tools/dax-syntax-checker" className="text-fd-primary hover:underline">
            DAX Syntax Checker
          </Link>{' '}
          marks the exact spot in the formula. For a model that&apos;s slow or giving wrong numbers without an error,
          try the{' '}
          <Link href="/health-check" className="text-fd-primary hover:underline">
            Model Health Check
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
