import type { Metadata } from 'next';
import Link from 'next/link';
import { CircleCheck } from 'lucide-react';
import { CONTACT_EMAIL, REVIEW_TURNAROUND } from '@/lib/model-review';

export const metadata: Metadata = {
  title: 'Thanks for booking a model review',
  description: 'What to send next for your Power BI model review.',
  robots: { index: false, follow: false },
};

const subject = encodeURIComponent('Model review: my .vpax');
const body = encodeURIComponent(
  "Email I paid with:\nModel name:\nWhat worries you most about this model (wrong numbers, speed, something else):\nCall or email Q&A? If a call, good times (and your time zone):\n\n(Attach the .vpax file.)",
);

export default function ModelReviewThanksPage() {
  return (
    <div className="mx-auto w-full max-w-2xl px-6 py-16 sm:py-24">
      <CircleCheck className="mb-4 size-10 text-emerald-500" aria-hidden />
      <h1 className="mb-3 text-4xl font-bold tracking-tight">Thanks, your review is booked</h1>
      <p className="mb-10 text-lg text-fd-muted-foreground">
        Stripe has emailed your receipt. One more step and we can start.
      </p>

      <h2 className="text-xl font-semibold">1. Export a .vpax from DAX Studio</h2>
      <p className="mt-2 text-fd-muted-foreground">
        Open DAX Studio (free from{' '}
        <a href="https://daxstudio.org" target="_blank" rel="noopener" className="text-fd-primary hover:underline">
          daxstudio.org
        </a>
        ) and connect it to your report open in Power BI Desktop, or to the published semantic model. On the{' '}
        <strong className="text-fd-foreground">Advanced</strong> tab, choose{' '}
        <strong className="text-fd-foreground">Export Metrics</strong> and save the file. It contains the
        model&apos;s structure, sizes and formulas, not your data.
      </p>

      <h2 className="mt-8 text-xl font-semibold">2. Email it to us</h2>
      <p className="mt-2 text-fd-muted-foreground">
        Send the .vpax to{' '}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-fd-primary hover:underline">
          {CONTACT_EMAIL}
        </a>{' '}
        from any address, and tell us:
      </p>
      <ul className="mt-3 list-disc space-y-1.5 pl-5 text-fd-muted-foreground">
        <li>the email you paid with, so we can match your order</li>
        <li>what worries you most: wrong numbers, slow reports, or something else</li>
        <li>whether you would like the 30-minute call or Q&amp;A by email, and if a call, a few times that suit you with your time zone</li>
      </ul>
      <a
        href={`mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`}
        className="mt-6 inline-flex items-center justify-center rounded-lg bg-fd-primary px-6 py-3 text-sm font-semibold text-fd-primary-foreground transition-opacity hover:opacity-90"
      >
        Write the email
      </a>
      <p className="mt-2 text-xs text-fd-muted-foreground">
        Opens your email app with the questions filled in. Remember to attach the .vpax.
      </p>

      <h2 className="mt-10 text-xl font-semibold">What happens next</h2>
      <p className="mt-2 text-fd-muted-foreground">
        We confirm we&apos;ve received your file within one working day. Your written report arrives within{' '}
        {REVIEW_TURNAROUND} of that, and we&apos;ll set up the call. Please don&apos;t send the .pbix unless we ask:
        unlike the .vpax, it contains your data.
      </p>

      <p className="mt-10 text-sm text-fd-muted-foreground">
        Want a head start? Run the{' '}
        <Link href="/health-check" className="text-fd-primary hover:underline">
          free health check
        </Link>{' '}
        on the same file to see the automated findings now.
      </p>
    </div>
  );
}
