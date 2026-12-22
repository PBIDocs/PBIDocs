import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Check, Database, LineChart, Tags } from 'lucide-react';
import { Faq } from '@/components/faq';
import { AwsCostsSignup } from '@/components/aws-costs-signup';
import { CONTACT_EMAIL } from '@/lib/model-review';
import { AWS_EARLY_BIRD_PRICE, AWS_TEMPLATE_PRICE, awsPreorderHref } from '@/lib/aws-costs';

export const metadata: Metadata = {
  title: 'AWS Costs in Power BI: Ready-Made Template',
  description:
    'A ready-made Power BI model for your AWS bill: built on the FOCUS export, with tags, dates and Savings Plans handled, and report pages that explain why the bill moved. In development, early-bird pre-orders open.',
  alternates: {
    canonical: '/aws-costs',
  },
};

const included = [
  'Athena views that turn the AWS FOCUS export into a model-sized table, with your tags as columns',
  'A Power BI semantic model with a date table, relationships and measures already set up',
  'Billed vs effective cost done right, so it matches the invoice and shows what teams really cost',
  'Report pages: monthly trend, by account, service and team, untagged spend, and Savings Plan coverage',
  'A "what changed" page that shows which accounts and services moved the bill month on month',
  'A setup guide written for Power BI people who don’t live in the AWS console',
];

const questions = [
  { icon: LineChart, title: 'Why did the bill jump?', body: 'Month-on-month change broken down by account, service and region, biggest movers first.' },
  { icon: Tags, title: 'Who owns this spend?', body: 'Cost by team, product or cost centre from your tags, and how much has no owner at all.' },
  { icon: Database, title: 'Does it match the invoice?', body: 'Billed cost that reconciles with AWS, next to effective cost with commitments spread fairly.' },
];

const mockBars = [
  { label: 'EC2', value: 82 },
  { label: 'RDS', value: 54 },
  { label: 'S3', value: 31 },
  { label: 'EKS', value: 26 },
  { label: 'Data transfer', value: 18 },
];

const faqItems = [
  {
    question: 'Is the template available now?',
    answer:
      "Not yet. We're finding out how many people want it before we build it. Pre-order at the early-bird price or leave your email, and you'll hear from us when it's ready.",
  },
  {
    question: "What if you don't build it?",
    answer:
      "Then everyone who pre-ordered gets a full refund, and we'll tell you why. You're paying to reserve the early-bird price, not for something that might not arrive.",
  },
  {
    question: 'What do I need on the AWS side?',
    answer:
      'An AWS Data Export in the FOCUS format, delivered to an S3 bucket, and Amazon Athena to query it. The setup guide walks through all of it. Our free article covers the same steps if you want to build your own.',
  },
  {
    question: 'Does it work with Microsoft Fabric?',
    answer:
      'That is the plan: the same model on a Fabric Lakehouse, loaded from S3 with a shortcut. Tell us in your pre-order email if that is how you would use it.',
  },
  {
    question: 'Do you see our billing data?',
    answer:
      'No. The template runs in your own Power BI and AWS accounts. Nothing is sent to us.',
  },
  {
    question: 'What about Azure and Google Cloud costs?',
    answer:
      'The model is built on FOCUS, the standard billing format all three clouds export, so adding them later is the natural next step. AWS comes first.',
  },
];

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqItems.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: { '@type': 'Answer', text: item.answer },
  })),
};

function PreorderButton({ className = '' }: { className?: string }) {
  return (
    <a
      href={awsPreorderHref()}
      className={`inline-flex items-center justify-center gap-2 rounded-lg bg-fd-primary px-6 py-3 text-sm font-semibold text-fd-primary-foreground transition-opacity hover:opacity-90 ${className}`}
    >
      Pre-order for {AWS_EARLY_BIRD_PRICE}
      <ArrowRight className="size-4" aria-hidden />
    </a>
  );
}

// A static sketch of one report page, so visitors can picture the product.
// Labelled as a mock-up: the numbers are made up.
function ReportMockup() {
  const max = Math.max(...mockBars.map((b) => b.value));
  return (
    <figure className="rounded-2xl border border-fd-border bg-fd-card p-5 shadow-sm">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <p className="text-sm font-semibold">AWS spend, November</p>
        <p className="text-xs text-fd-muted-foreground">Mock-up, sample numbers</p>
      </div>
      <div className="mb-5 grid grid-cols-3 gap-3">
        {[
          { label: 'Effective cost', value: '$211k' },
          { label: 'vs October', value: '+14%' },
          { label: 'Untagged', value: '9%' },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-lg border border-fd-border p-3">
            <p className="text-xs text-fd-muted-foreground">{kpi.label}</p>
            <p className="mt-1 text-xl font-bold tracking-tight">{kpi.value}</p>
          </div>
        ))}
      </div>
      <p className="mb-2 text-xs font-medium text-fd-muted-foreground">Cost by service ($k)</p>
      <ul className="flex flex-col gap-2">
        {mockBars.map((b) => (
          <li key={b.label} className="grid grid-cols-[6.5rem_1fr_2.5rem] items-center gap-2 text-xs">
            <span className="truncate text-fd-muted-foreground">{b.label}</span>
            <span className="h-3 rounded bg-fd-primary/80" style={{ width: `${(b.value / max) * 100}%` }} />
            <span className="text-right tabular-nums">{b.value}</span>
          </li>
        ))}
      </ul>
      <figcaption className="mt-4 rounded-lg bg-fd-accent/60 p-3 text-xs">
        <span className="font-semibold">What changed:</span> EC2 in the prod-data account rose $19k after new instances
        in us-east-1 on Nov 6. Savings Plan coverage fell from 71% to 63%.
      </figcaption>
    </figure>
  );
}

export default function AwsCostsPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-16 sm:py-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="mb-3 inline-block rounded-full border border-fd-border px-3 py-1 text-xs font-medium text-fd-muted-foreground">
            In development · early-bird pre-orders open
          </p>
          <h1 className="mb-4 text-4xl font-bold tracking-tight">
            Your AWS bill, in the Power BI your finance team already uses
          </h1>
          <p className="mb-8 max-w-xl text-lg text-fd-muted-foreground">
            Power BI has no AWS billing connector, and the export AWS gives you is millions of rows of awkward data. This
            template does the hard part: a ready-made model and reports that show where the money goes and why the bill
            moved.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <PreorderButton />
            <p className="text-sm text-fd-muted-foreground">
              <span className="line-through">{AWS_TEMPLATE_PRICE}</span> early-bird price. Full refund if we don&apos;t
              ship it.
            </p>
          </div>
        </div>
        <ReportMockup />
      </div>

      <h2 className="mt-20 text-2xl font-bold tracking-tight">The questions it answers</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {questions.map((q) => (
          <div key={q.title} className="rounded-xl border border-fd-border p-5">
            <q.icon className="size-5 text-fd-primary" aria-hidden />
            <h3 className="mt-3 font-semibold">{q.title}</h3>
            <p className="mt-1.5 text-sm text-fd-muted-foreground">{q.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-16 grid gap-6 rounded-2xl border-2 border-fd-primary p-6 sm:grid-cols-[1fr_auto] sm:items-center sm:p-8">
        <div>
          <p className="text-3xl font-bold tracking-tight">
            {AWS_EARLY_BIRD_PRICE}
            <span className="ml-2 text-lg font-normal text-fd-muted-foreground line-through">{AWS_TEMPLATE_PRICE}</span>
          </p>
          <p className="mt-1 text-sm text-fd-muted-foreground">
            One-off payment, per company. Early-bird price for pre-orders only.
          </p>
          <ul className="mt-5 flex flex-col gap-2.5 text-sm">
            {included.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-fd-primary" aria-hidden />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col items-stretch gap-2 sm:w-56">
          <PreorderButton />
          <p className="text-center text-xs text-fd-muted-foreground">Full refund if we don&apos;t ship it</p>
        </div>
      </div>

      <div className="mt-12 rounded-xl border border-fd-border p-6">
        <h2 className="font-semibold">Not ready to pre-order?</h2>
        <p className="mb-4 mt-1 text-sm text-fd-muted-foreground">
          Leave your email and we&apos;ll tell you when it&apos;s ready. Or build it yourself with our free guide:{' '}
          <Link href="/blog/aws-costs-in-power-bi" className="text-fd-primary hover:underline">
            How to get AWS costs into Power BI
          </Link>
          . Want a quick look first? Drop an export into the free{' '}
          <Link href="/tools/aws-bill-check?utm_source=pbidocs&utm_medium=aws-costs" className="text-fd-primary hover:underline">
            AWS Bill Check
          </Link>
          .
        </p>
        <AwsCostsSignup />
      </div>

      <Faq items={faqItems} showHeading />

      <p className="mt-12 text-center text-sm text-fd-muted-foreground">
        Questions, or want something specific in it? Email{' '}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-fd-primary hover:underline">
          {CONTACT_EMAIL}
        </a>
        .
      </p>
    </div>
  );
}
