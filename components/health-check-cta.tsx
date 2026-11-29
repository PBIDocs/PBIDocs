import Link from 'next/link';
import { ArrowRight, HeartPulse } from 'lucide-react';

// Small box pointing readers at the free model health check (/health-check).
// `from` becomes utm_content, so analytics can tell which kind of page sent the visit.
export function HealthCheckCta({ from }: { from: string }) {
  return (
    <Link
      href={`/health-check?utm_source=pbidocs&utm_medium=cta&utm_content=${from}`}
      className="not-prose group mt-10 flex items-center gap-4 rounded-xl border border-fd-border p-4 no-underline transition-colors hover:border-fd-primary/50 hover:bg-fd-accent/50"
    >
      <HeartPulse className="size-6 shrink-0 text-fd-primary" aria-hidden />
      <span className="flex-1 text-sm">
        <span className="font-semibold text-fd-foreground">
          Free: check your Power BI model&apos;s health{' '}
          <ArrowRight className="inline size-4 transition-transform group-hover:translate-x-1" aria-hidden />
        </span>
        <span className="block text-fd-muted-foreground">
          Find what&apos;s making your numbers wrong and your model slow. Your file never leaves your browser.
        </span>
      </span>
    </Link>
  );
}
