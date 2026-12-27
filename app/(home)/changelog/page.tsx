import type { Metadata } from 'next';
import { changelog } from '@/lib/changelog';

export const metadata: Metadata = {
  title: 'Changelog',
  description: "What's new and changed in the PBIDocs Power BI content.",
  alternates: {
    canonical: '/changelog',
  },
};

export default function ChangelogPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16 sm:py-24">
      <h1 className="text-4xl font-bold tracking-tight mb-3">Changelog</h1>
      <p className="text-lg text-fd-muted-foreground mb-16">
        A running record of meaningful additions and fixes to the Power BI content on this site.
        Site design, theming, and infrastructure changes aren&apos;t tracked here.
      </p>

      <div className="changelog-entries relative space-y-14">
        <div
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-[5px] w-px bg-fd-border"
        />
        {changelog.map((group) => (
          <section key={group.date} className="relative pl-8">
            <span className="absolute left-0 top-1.5 size-2.5 rounded-full bg-fd-primary ring-4 ring-fd-background" />
            <h2 className="text-sm font-semibold text-fd-muted-foreground tracking-wide mb-4">
              {group.date}
            </h2>
            <ul className="space-y-3">
              {group.entries.map((entry, i) => (
                <li key={i} className="flex gap-2.5 leading-relaxed">
                  <span className="text-fd-muted-foreground/60 select-none">–</span>
                  <span>{entry}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
