import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Check, FileText, MessagesSquare, Search } from 'lucide-react';
import { Faq } from '@/components/faq';
import {
  CONTACT_EMAIL,
  REVIEW_INTRO_PRICE,
  REVIEW_PRICE,
  REVIEW_TURNAROUND,
  reviewBuyHref,
  reviewPriceLabel,
} from '@/lib/model-review';

export const metadata: Metadata = {
  title: 'Power BI Model Review',
  description: `An expert review of your Power BI semantic model: what's making numbers wrong and reports slow, the fixes in priority order with the DAX and Power Query to apply them, and a 30-minute call or written Q&A by email. Delivered in ${REVIEW_TURNAROUND}.`,
  alternates: {
    canonical: '/model-review',
  },
};

const included = [
  'Every relationship, measure and large column checked by a Power BI developer, not just the automated rules',
  'A written report: what is wrong, why it matters, and the fixes in priority order',
  'The DAX and Power Query changes to apply each fix, ready to paste',
  'Descriptions for your measures, checked by a person',
  'A 30-minute video call to go through it, or written Q&A by email if you prefer',
];

const steps = [
  {
    icon: FileText,
    title: 'Pay and send your .vpax',
    body: 'After paying, you get instructions to email a .vpax file exported from DAX Studio. It holds sizes, relationships and formulas, not your data.',
  },
  {
    icon: Search,
    title: 'We review the model',
    body: `A Power BI developer works through the model and writes up the findings, with the fixes to apply. You get the report within ${REVIEW_TURNAROUND}.`,
  },
  {
    icon: MessagesSquare,
    title: 'Go through it together',
    body: 'A 30-minute call at a time that suits you, or questions and answers by email if you prefer, to walk through the fixes and anything else about your model.',
  },
];

const faqItems = [
  {
    question: 'How is this different from the free health check?',
    answer:
      "The free health check runs automated rules over your model's metadata. The review adds a person: someone reads your measures and relationships in context, works out which problems actually affect your numbers, and writes the exact changes to make. You also get a call to go through it.",
  },
  {
    question: 'Do you need my data?',
    answer:
      "No. A .vpax file from DAX Studio contains the model's structure, sizes and DAX formulas, but no table rows. If a problem can only be confirmed with the .pbix file, we'll ask first, and you decide.",
  },
  {
    question: 'What happens to my files?',
    answer:
      'They are used only for your review, never shared, and deleted once the review is finished. Ask and we will delete them sooner.',
  },
  {
    question: 'What size of model can you review?',
    answer:
      "Any model DAX Studio can export a .vpax from, in Power BI Desktop, Pro, Premium or Fabric. For very large models (hundreds of measures or tables), email us first and we'll tell you whether one review covers it.",
  },
  {
    question: 'Can you make the changes for me?',
    answer:
      'The review gives you the exact changes to make. If you want them applied for you, mention it on the call and we can quote separately.',
  },
  {
    question: 'Can I get an invoice?',
    answer: `Yes. Stripe emails a receipt after payment. If your company needs a formal invoice with its details, email ${CONTACT_EMAIL}.`,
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

function BuyButton({ className = '' }: { className?: string }) {
  return (
    <a
      href={reviewBuyHref()}
      className={`inline-flex items-center justify-center gap-2 rounded-lg bg-fd-primary px-6 py-3 text-sm font-semibold text-fd-primary-foreground transition-opacity hover:opacity-90 ${className}`}
    >
      Book a model review
      <ArrowRight className="size-4" aria-hidden />
    </a>
  );
}

export default function ModelReviewPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-16 sm:py-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <h1 className="mb-3 text-4xl font-bold tracking-tight">Power BI Model Review</h1>
      <p className="mb-8 max-w-2xl text-lg text-fd-muted-foreground">
        Numbers that don&apos;t match finance, reports that take ages to load, a model nobody wants to touch. Get
        an expert to go through your semantic model and tell you exactly what to fix, and in what order.
      </p>

      <div className="grid gap-6 rounded-2xl border-2 border-fd-primary p-6 sm:grid-cols-[1fr_auto] sm:items-center sm:p-8">
        <div>
          <p className="text-3xl font-bold tracking-tight">
            {REVIEW_INTRO_PRICE || REVIEW_PRICE}
            {REVIEW_INTRO_PRICE && (
              <span className="ml-2 text-lg font-normal text-fd-muted-foreground line-through">{REVIEW_PRICE}</span>
            )}
          </p>
          <p className="mt-1 text-sm text-fd-muted-foreground">
            One-off payment, per model. Report within {REVIEW_TURNAROUND}.
            {REVIEW_INTRO_PRICE && ' Launch price for the first reviews.'}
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
          <BuyButton />
          <p className="text-center text-xs text-fd-muted-foreground">Secure payment by Stripe</p>
        </div>
      </div>

      <h2 className="mt-16 text-2xl font-bold tracking-tight">How it works</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {steps.map((s, i) => (
          <div key={s.title} className="rounded-xl border border-fd-border p-5">
            <s.icon className="size-5 text-fd-primary" aria-hidden />
            <h3 className="mt-3 font-semibold">
              {i + 1}. {s.title}
            </h3>
            <p className="mt-1.5 text-sm text-fd-muted-foreground">{s.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 rounded-xl border border-fd-border p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
        <div>
          <h2 className="font-semibold">Not sure yet? Start with the free health check</h2>
          <p className="mt-1 text-sm text-fd-muted-foreground">
            See your model&apos;s score and the automated findings in under a minute. Your file never leaves your
            browser.
          </p>
        </div>
        <Link
          href="/health-check?utm_source=pbidocs&utm_medium=model-review"
          className="mt-4 block shrink-0 rounded-lg border border-fd-border px-5 py-2.5 text-center text-sm font-semibold hover:bg-fd-accent sm:mt-0"
        >
          Run the free check
        </Link>
      </div>

      <Faq items={faqItems} showHeading />

      <div className="mt-12 text-center">
        <BuyButton />
        <p className="mt-3 text-sm text-fd-muted-foreground">
          {reviewPriceLabel}. Questions first? Email{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-fd-primary hover:underline">
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      </div>
    </div>
  );
}
