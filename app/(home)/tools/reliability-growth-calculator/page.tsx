import type { Metadata } from 'next';
import Link from 'next/link';
import { ReliabilityGrowthCalculator } from '@/components/tools/reliability-growth-calculator';
import { ToolJsonLd } from '@/components/tool-json-ld';

export const metadata: Metadata = {
  title: 'Reliability Growth Calculator (Crow-AMSAA)',
  description:
    'Paste failure times from a test-fix-test program to get the Crow-AMSAA β and λ, instantaneous versus cumulative MTBF, the test hours needed to reach an MTBF requirement, a growth curve, and the DAX for Power BI.',
  alternates: {
    canonical: '/tools/reliability-growth-calculator',
  },
};

export default function ReliabilityGrowthCalculatorPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-16 sm:py-24">
      <ToolJsonLd href="/tools/reliability-growth-calculator" />
      <h1 className="mb-3 text-4xl font-bold tracking-tight">Reliability Growth Calculator</h1>
      <p className="mb-10 max-w-3xl text-lg text-fd-muted-foreground">
        Paste the test hours at each failure in a test-fix-test program and see whether the fixes are working, how
        reliable the design is now rather than on average, and how much more testing it needs to meet its MTBF
        requirement. Then take the same analysis into Power BI as DAX.
      </p>

      <ReliabilityGrowthCalculator />

      <div className="mt-14 max-w-3xl space-y-3 border-t border-fd-border pt-8 text-sm text-fd-muted-foreground">
        <p>
          Free, with no sign-in and no request limit. Everything runs in your browser, and nothing you paste is sent
          anywhere.
        </p>
        <p>
          <strong className="text-fd-foreground">How it&apos;s calculated.</strong> The Crow-AMSAA model treats expected
          failures by t test hours as λ × t<sup>β</sup>. For a test that stops at a set time T, the maximum likelihood
          estimates are β = n ÷ Σ ln(T ÷ t<sub>i</sub>) and λ = n ÷ T<sup>β</sup>, and the instantaneous MTBF at the end
          of the test works out to T ÷ (n × β). These are point estimates: with few failures, β is uncertain and the
          estimate is biased, so use a statistics package for bias-corrected values and confidence bounds before a
          formal assessment.
        </p>
        <p>
          The projection assumes failures keep being found and fixed at the same rate. Deferred fixes, a new
          configuration, or a change in test conditions start a new curve. See{' '}
          <Link href="/docs/dax-patterns/reliability-growth" className="text-fd-primary hover:underline">
            Reliability Growth (Crow-AMSAA)
          </Link>{' '}
          for the measures and the mistakes to avoid, and the{' '}
          <Link href="/tutorials/build-a-reliability-growth-dashboard" className="text-fd-primary hover:underline">
            reliability growth tutorial
          </Link>{' '}
          to build the full report. For fielded assets with a steady failure rate, use the{' '}
          <Link href="/tools/reliability-calculator" className="text-fd-primary hover:underline">
            Reliability Calculator
          </Link>
          ; for parts that wear out, the{' '}
          <Link href="/tools/weibull-analysis" className="text-fd-primary hover:underline">
            Weibull Analysis
          </Link>
          . Or browse all the{' '}
          <Link href="/tools" className="text-fd-primary hover:underline">
            Power BI tools
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
