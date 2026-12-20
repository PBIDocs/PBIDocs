import Link from 'next/link';
import { ArrowRight, Cloud } from 'lucide-react';

// Box pointing readers at the AWS costs template page (/aws-costs).
// Used at the end of the "AWS costs in Power BI" article.
export function AwsCostsCta() {
  return (
    <Link
      href="/aws-costs?utm_source=pbidocs&utm_medium=cta&utm_content=aws-article"
      className="not-prose group mt-10 flex items-center gap-4 rounded-xl border-2 border-fd-primary/60 p-4 no-underline transition-colors hover:border-fd-primary hover:bg-fd-accent/50"
    >
      <Cloud className="size-6 shrink-0 text-fd-primary" aria-hidden />
      <span className="flex-1 text-sm">
        <span className="font-semibold text-fd-foreground">
          Rather not build it yourself? A ready-made AWS costs model for Power BI{' '}
          <ArrowRight className="inline size-4 transition-transform group-hover:translate-x-1" aria-hidden />
        </span>
        <span className="block text-fd-muted-foreground">
          The Athena views, tags, dates and measures done for you, with report pages that explain why the bill moved.
          In development: get the early-bird price.
        </span>
      </span>
    </Link>
  );
}
