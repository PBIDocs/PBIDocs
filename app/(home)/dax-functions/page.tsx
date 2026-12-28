import type { Metadata } from "next";
import Link from "next/link";
import { DaxFunctionReference } from "@/components/dax-function-reference";
import { DAX_FUNCTIONS } from "@/lib/dax-function-reference";
import { gitConfig } from "@/lib/shared";
import { HeroDotGrid } from "@/components/hero-dot-grid";

const functionCount = DAX_FUNCTIONS.length;
const categoryCount = new Set(DAX_FUNCTIONS.map((f) => f.category)).size;
const pageCount = new Set(DAX_FUNCTIONS.map((f) => f.href.split("#")[0])).size;

export const metadata: Metadata = {
  title: "DAX Function Reference: Syntax, Examples & Common Mistakes",
  description: `Search ${functionCount} DAX functions by name or purpose, from CALCULATE and DIVIDE to SAMEPERIODLASTYEAR and WINDOW. Each links to a page with syntax, worked examples, and the mistakes to avoid.`,
  alternates: {
    canonical: "/dax-functions",
  },
};

export default function DaxFunctionsPage() {
  const requestUrl = `https://github.com/${gitConfig.user}/${gitConfig.repo}/issues/new?title=`;
  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <HeroDotGrid height={700} />
      </div>
      <div className="mx-auto w-full max-w-6xl px-6 py-16 sm:py-24">
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            DAX Function <span className="text-fd-primary">Reference</span>
          </h1>
          <p className="mt-4 text-lg text-fd-muted-foreground">
            Every function here has a PBIDocs page: syntax, worked examples, and
            the mistakes that trip people up. Search by name, or by what
            you&apos;re trying to do.
          </p>
          <dl className="mt-8 flex justify-center gap-10 sm:gap-16">
            {[
              [functionCount, "functions"],
              [categoryCount, "categories"],
              [pageCount, "in-depth pages"],
            ].map(([n, label]) => (
              <div key={label}>
                <dt className="sr-only">{label}</dt>
                <dd className="font-mono text-3xl text-fd-primary">{n}</dd>
                <dd className="text-sm text-fd-muted-foreground">{label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <DaxFunctionReference requestUrl={requestUrl} />

        <div className="mx-auto mt-16 max-w-3xl space-y-3 border-t border-fd-border pt-8 text-sm text-fd-muted-foreground">
          <p>
            New to DAX? Start with{" "}
            <Link
              href="/docs/dax/introduction"
              className="text-fd-primary hover:underline"
            >
              Introduction to DAX
            </Link>
            ,{" "}
            <Link
              href="/docs/dax/filter-context"
              className="text-fd-primary hover:underline"
            >
              filter context
            </Link>
            , and{" "}
            <Link
              href="/docs/dax/calculate"
              className="text-fd-primary hover:underline"
            >
              CALCULATE
            </Link>
            , which explain how every function on this page behaves.
          </p>
          <p>
            Writing a formula that won&apos;t save? The{" "}
            <Link
              href="/tools/dax-syntax-checker"
              className="text-fd-primary hover:underline"
            >
              DAX Syntax Checker
            </Link>{" "}
            marks the mistake, and{" "}
            <Link href="/errors" className="text-fd-primary hover:underline">
              Power BI Error Messages
            </Link>{" "}
            explains the error you got. Working in Power Query? The{" "}
            <Link href="/m-functions" className="text-fd-primary hover:underline">
              M Function Reference
            </Link>{" "}
            covers the M side.
          </p>
        </div>
      </div>
    </div>
  );
}
