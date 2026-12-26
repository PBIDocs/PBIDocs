'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/cn';
import { QUESTIONS, TOPICS, type Topic } from '@/lib/interview-questions';

export function InterviewQuestions() {
  const [topic, setTopic] = useState<Topic | 'All'>('All');
  const [practice, setPractice] = useState(false);
  const [revealed, setRevealed] = useState<Set<string>>(new Set());

  const shown = topic === 'All' ? QUESTIONS : QUESTIONS.filter((q) => q.topic === topic);
  const reveal = (id: string) => setRevealed((r) => new Set(r).add(id));

  return (
    <div>
      <div className="z-10 -mx-4 sm:sticky sm:top-14 mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-fd-border bg-fd-background/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-xl sm:border">
        <div className="flex flex-wrap gap-1 text-xs">
          {(['All', ...TOPICS] as const).map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={topic === t}
              onClick={() => setTopic(t)}
              className={cn(
                'rounded-full border px-3 py-1 font-medium transition-colors',
                topic === t
                  ? 'border-fd-primary bg-fd-primary text-fd-primary-foreground'
                  : 'border-fd-border text-fd-muted-foreground hover:text-fd-foreground',
              )}
            >
              {t}
              {t !== 'All' && (
                <span className="ml-1 opacity-70">{QUESTIONS.filter((q) => q.topic === t).length}</span>
              )}
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-pressed={practice}
          onClick={() => {
            setPractice((p) => !p);
            setRevealed(new Set());
          }}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors',
            practice ? 'border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300' : 'border-fd-border hover:bg-fd-muted',
          )}
        >
          {practice ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
          {practice ? 'Practice mode on: answers hidden' : 'Practice mode: hide answers'}
        </button>
      </div>

      <ol className="space-y-4">
        {shown.map((q) => {
          const n = QUESTIONS.indexOf(q) + 1;
          const hidden = practice && !revealed.has(q.id);
          return (
            <li key={q.id} id={q.id} className="scroll-mt-32 rounded-xl border border-fd-border p-5">
              <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-mono text-fd-muted-foreground">Q{n}</span>
                <span className="rounded-full bg-fd-primary/10 px-2 py-0.5 font-semibold text-fd-primary">{q.topic}</span>
              </div>
              <h3 className="mb-3 text-lg font-semibold">{q.q}</h3>
              {hidden ? (
                <button
                  type="button"
                  onClick={() => reveal(q.id)}
                  className="w-full rounded-lg border border-dashed border-fd-border px-4 py-6 text-sm text-fd-muted-foreground hover:border-fd-primary/60 hover:text-fd-foreground"
                >
                  Answer it out loud first, then select to reveal the model answer
                </button>
              ) : (
                <>
                  <p className="text-fd-muted-foreground">{q.a}</p>
                  <p className="mt-3 rounded-lg border-l-2 border-emerald-500 bg-emerald-500/5 px-3 py-2 text-sm">
                    <strong className="text-emerald-700 dark:text-emerald-400">What a strong answer adds:</strong> {q.strong}
                  </p>
                  <Link
                    href={q.learn.href}
                    className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-fd-primary hover:underline"
                  >
                    Go deeper: {q.learn.label} <ArrowRight className="size-3.5" />
                  </Link>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
