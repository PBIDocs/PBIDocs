import type { Metadata } from 'next';
import Link from 'next/link';
import { AwsBillCheck } from '@/components/tools/aws-bill-check';
import { ToolJsonLd } from '@/components/tool-json-ld';

export const metadata: Metadata = {
  title: 'AWS Bill Check: See Where Your AWS Money Goes',
  description:
    'Drop in an AWS FOCUS or Cost and Usage Report export and see spend by service, account, region and tag, what changed since last month, and how much has no owner. Free, and read in your browser: nothing is uploaded.',
  alternates: {
    canonical: '/tools/aws-bill-check',
  },
};

export default function AwsBillCheckPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-16 sm:py-24">
      <ToolJsonLd href="/tools/aws-bill-check" />
      <h1 className="mb-3 text-4xl font-bold tracking-tight">AWS Bill Check</h1>
      <p className="mb-10 max-w-3xl text-lg text-fd-muted-foreground">
        Drop in your AWS billing export and see where the money goes: by service, account, region and tag, what changed
        since last month, and how much of the bill has no owner. Free, with no sign-in, and your file never leaves your
        browser.
      </p>

      <AwsBillCheck />

      <div className="mt-14 max-w-3xl space-y-3 border-t border-fd-border pt-8 text-sm text-fd-muted-foreground">
        <p>
          <strong className="text-fd-foreground">Where do I get the file?</strong> In the AWS console, open Billing and
          Cost Management, then Data Exports. Create a FOCUS export (or use an existing Cost and Usage Report) delivered
          to an S3 bucket, then download a month&apos;s files from the bucket. Exports set up in the management account
          cover every account in your organization. Step by step:{' '}
          <Link href="/blog/aws-costs-in-power-bi" className="text-fd-primary hover:underline">
            How to get AWS costs into Power BI
          </Link>
          .
        </p>
        <p>
          <strong className="text-fd-foreground">What happens to my data?</strong> Nothing leaves your computer. The file
          is read and added up by this page in your browser, and closing the tab clears it.
        </p>
        <p>
          <strong className="text-fd-foreground">Does it work for Azure or Google Cloud?</strong> Their FOCUS exports use
          the same columns, so they work too. It&apos;s built and tested for AWS first.
        </p>
        <p>
          The sample data is a made-up company. The tool was also tested against the FinOps Foundation&apos;s{' '}
          <a
            href="https://github.com/FinOps-Open-Cost-and-Usage-Spec/FOCUS-Sample-Data"
            className="text-fd-primary hover:underline"
            rel="noopener"
          >
            FOCUS sample data
          </a>{' '}
          (CC BY 4.0).
        </p>
      </div>
    </div>
  );
}
