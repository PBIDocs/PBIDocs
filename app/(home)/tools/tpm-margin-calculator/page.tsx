import type { Metadata } from 'next';
import Link from 'next/link';
import { TpmMarginCalculator } from '@/components/tools/tpm-margin-calculator';
import { ToolJsonLd } from '@/components/tool-json-ld';

export const metadata: Metadata = {
  title: 'TPM Margin Calculator (Mass & Power Budgets)',
  description:
    'Paste a mass or power budget history to get predicted value with growth allowance by maturity, margin against a planned profile, green/amber/red status per report, item margins against allocations, and the DAX for Power BI.',
  alternates: {
    canonical: '/tools/tpm-margin-calculator',
  },
};

export default function TpmMarginCalculatorPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-16 sm:py-24">
      <ToolJsonLd href="/tools/tpm-margin-calculator" />
      <h1 className="mb-3 text-4xl font-bold tracking-tight">TPM Margin Calculator</h1>
      <p className="mb-10 max-w-3xl text-lg text-fd-muted-foreground">
        Paste a mass, power, or any not-to-exceed budget, one row per item per report, and see how much margin is
        really left once estimates are allowed to grow, whether it&apos;s where the plan says it should be, and which
        items are over their share. Then take the same measures into Power BI as DAX.
      </p>

      <TpmMarginCalculator />

      <div className="mt-14 max-w-3xl space-y-3 border-t border-fd-border pt-8 text-sm text-fd-muted-foreground">
        <p>
          Free, with no sign-in and no request limit. Everything runs in your browser, and nothing you paste is sent
          anywhere.
        </p>
        <p>
          <strong className="text-fd-foreground">How it&apos;s calculated.</strong> Each item&apos;s predicted value is
          its current best estimate times one plus the growth allowance for its maturity. Margin is the limit minus the
          total predicted value, as a share of the limit; some programs divide by the predicted value instead, so say
          which on the report. Red means over the limit, amber means under it but below the planned margin for that
          report, and green means at or above plan.
        </p>
        <p>
          The{' '}
          <Link href="/tutorials/build-a-tpm-mass-budget-dashboard" className="text-fd-primary hover:underline">
            TPM mass budget tutorial
          </Link>{' '}
          builds the full report in Power BI from the same data, and{' '}
          <Link href="/docs/dax-patterns/tpm-margin" className="text-fd-primary hover:underline">
            Technical Performance Measures
          </Link>{' '}
          explains each measure. For cost and schedule on the same program, try the{' '}
          <Link href="/tools/evm-calculator" className="text-fd-primary hover:underline">
            EVM Calculator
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
