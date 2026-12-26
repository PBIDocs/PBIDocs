import type { Metadata } from 'next';
import Link from 'next/link';
import { MessagesSquare } from 'lucide-react';
import { InterviewQuestions } from '@/components/interview-questions';
import { QUESTIONS, TOPICS } from '@/lib/interview-questions';

export const metadata: Metadata = {
  title: `Power BI Interview Questions and Answers (${QUESTIONS.length} with Model Answers)`,
  description: `${QUESTIONS.length} Power BI interview questions on DAX, data modeling, Power Query, the service, and real troubleshooting scenarios, each with a short model answer, what a strong answer adds, and a practice mode that hides the answers.`,
  alternates: {
    canonical: '/interview-questions',
  },
};

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: QUESTIONS.map((q) => ({
    '@type': 'Question',
    name: q.q,
    acceptedAnswer: { '@type': 'Answer', text: q.a },
  })),
};

const linkClass = 'text-fd-primary hover:underline';

export default function InterviewQuestionsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-fd-primary/10 px-3 py-1 text-xs font-semibold text-fd-primary">
        <MessagesSquare className="size-3.5" />
        Interview prep
      </span>
      <h1 className="mb-3 text-4xl font-bold tracking-tight">Power BI interview questions</h1>
      <p className="mb-6 text-lg text-fd-muted-foreground">
        {QUESTIONS.length} common questions across {TOPICS.length} topics, from fundamentals to
        &ldquo;the numbers are wrong, what do you do?&rdquo; Each has a short answer you could say out loud, what turns
        it into a strong answer, and a link to learn it properly.
      </p>

      <section className="mb-10 space-y-2 text-sm text-fd-muted-foreground">
        <h2 className="text-lg font-semibold text-fd-foreground">How to use this page</h2>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            Turn on <strong className="text-fd-foreground">practice mode</strong>, answer each question out loud, then
            reveal the model answer and compare.
          </li>
          <li>
            Interviewers listen for <strong className="text-fd-foreground">why</strong>, not definitions. The
            &ldquo;strong answer&rdquo; line is usually the part that gets you the job.
          </li>
          <li>
            The <strong className="text-fd-foreground">Scenarios</strong> questions are the closest to a real
            interview. Practise those with your own examples from work.
          </li>
          <li>
            For DAX, the <Link href="/dax-practice" className={linkClass}>DAX practice questions</Link> test whether you
            can predict a result, which is what many technical interviews ask you to do on a whiteboard.
          </li>
        </ul>
      </section>

      <InterviewQuestions />

      <section className="mt-12 rounded-xl border border-fd-border p-6 text-sm text-fd-muted-foreground">
        <h2 className="mb-2 text-lg font-semibold text-fd-foreground">Preparing for a certification too?</h2>
        <p>
          The <Link href="/pl-300" className={linkClass}>PL-300 study guide</Link> maps every skill of the Power BI
          Data Analyst exam to a page, and the <Link href="/dp-600" className={linkClass}>DP-600 study guide</Link>{' '}
          does the same for Fabric. New to Power BI? Start with the{' '}
          <Link href="/docs/getting-started/learning-roadmap" className={linkClass}>
            learning roadmap
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
