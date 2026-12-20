'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Loader2, MessageSquare, RotateCcw, Send } from 'lucide-react';
import { cn } from '@/lib/cn';
import { renderContent } from '@/components/ask-ai';
import { UpgradeBanner } from '@/components/upgrade-banner';
import type { HealthReport } from '@/lib/health-check-rules';

// Must match MAX_MESSAGE_LENGTH / MAX_MESSAGES in functions/api/ask-model.ts.
const MAX_QUESTION = 2000;
const MAX_MESSAGES = 20;

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

function starterQuestions(r: HealthReport): string[] {
  const m = r.measures[0];
  const qs = [
    'Which relationships could make my totals wrong, and why?',
    r.measures.length ? 'Which of my measures are slow or risky, and how would you rewrite them?' : 'What measures should this model have?',
    'Write a year-to-date version of my main sales measure.',
  ];
  if (m) qs.splice(1, 0, `Explain [${m.name}] in plain English.`);
  return qs.slice(0, 4);
}

export function ModelChat({ report: r }: { report: HealthReport }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [limited, setLimited] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [isSubscriber, setIsSubscriber] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const sending = useRef(false);

  useEffect(() => {
    if (messages.length) endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [messages, busy]);

  if (!r.context) return null;
  const context = r.context;

  async function send(text: string) {
    const question = text.trim();
    if (!question || sending.current) return;
    if (question.length > MAX_QUESTION) {
      setError(`Keep your question under ${MAX_QUESTION} characters.`);
      return;
    }
    sending.current = true;
    const next = [...messages, { role: 'user' as const, content: question }].slice(-MAX_MESSAGES);
    // The conversation must start with a question
    while (next.length && next[0].role !== 'user') next.shift();
    setMessages(next);
    setInput('');
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/ask-model', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ modelName: r.modelName, context: context.text, messages: next }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 429) setLimited(true);
        throw new Error(data.error || 'Something went wrong. Try again.');
      }
      setMessages([...next, { role: 'assistant', content: data.reply }]);
      if (typeof data.remaining === 'number') setRemaining(data.remaining);
      setIsSubscriber(!!data.isSubscriber);
    } catch (err) {
      setMessages(messages);
      setInput(question);
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.');
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    void send(input);
  }

  return (
    <div id="ask-model" className="mt-6 rounded-2xl border-2 border-fd-primary/40 bg-fd-primary/5 p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-fd-primary/10 px-2.5 py-0.5 text-xs font-semibold text-fd-primary">
            <MessageSquare className="size-3.5" aria-hidden />
            New
          </span>
          <h2 className="text-2xl font-bold tracking-tight">Ask about your model</h2>
          <p className="mt-2 max-w-2xl text-fd-muted-foreground">
            An AI that knows your tables, relationships and measures. Ask why a number looks wrong, what a measure does,
            or get DAX written with your real column names.
          </p>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setMessages([]);
              setError('');
            }}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-fd-border px-3 py-1.5 text-xs font-medium hover:bg-fd-accent disabled:opacity-60"
          >
            <RotateCcw className="size-3.5" aria-hidden />
            New conversation
          </button>
        )}
      </div>

      {messages.length === 0 ? (
        <div className="mt-5 flex flex-wrap gap-2">
          {starterQuestions(r).map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => void send(q)}
              disabled={busy || limited}
              className="rounded-full border border-fd-border bg-fd-background px-3 py-1.5 text-left text-sm hover:border-fd-primary/60 hover:bg-fd-accent disabled:opacity-60"
            >
              {q}
            </button>
          ))}
        </div>
      ) : (
        <div className="mt-5 space-y-3" aria-live="polite">
          {messages.map((m, i) => (
            <div
              key={i}
              className={cn(
                'min-w-0 rounded-xl px-4 py-3 text-sm leading-relaxed',
                m.role === 'user'
                  ? 'ml-auto max-w-[85%] bg-fd-primary text-fd-primary-foreground'
                  : 'border border-fd-border bg-fd-background',
              )}
            >
              {m.role === 'user' ? <span className="whitespace-pre-wrap">{m.content}</span> : renderContent(m.content)}
            </div>
          ))}
          {busy && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-fd-border bg-fd-background px-4 py-3 text-sm text-fd-muted-foreground">
              <Loader2 className="size-4 animate-spin" aria-hidden />
              Reading your model…
            </div>
          )}
          <div ref={endRef} />
        </div>
      )}

      <form onSubmit={submit} className="mt-4 flex gap-2">
        <label htmlFor="ask-model-input" className="sr-only">
          Your question about this model
        </label>
        <input
          id="ask-model-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={messages.length ? 'Ask a follow-up…' : 'Ask anything about this model…'}
          maxLength={MAX_QUESTION}
          disabled={busy || limited}
          className="w-full rounded-lg border border-fd-border bg-fd-background px-4 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-fd-ring disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={busy || limited || !input.trim()}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-fd-primary px-4 py-2.5 text-sm font-semibold text-fd-primary-foreground hover:opacity-90 disabled:opacity-60"
        >
          <Send className="size-4" aria-hidden />
          <span className="sr-only sm:not-sr-only">Ask</span>
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-500">
          {error}
        </p>
      )}
      {limited && !isSubscriber && (
        <div className="mt-4">
          <UpgradeBanner variant="prominent" />
        </div>
      )}

      <p className="mt-3 text-xs text-fd-muted-foreground">
        Each question sends an outline of your model (names, types, relationships and DAX formulas, never table rows) to
        our AI, powered by Claude. Uses your Ask AI allowance
        {remaining !== null ? `: ${remaining.toLocaleString('en-US')} left ${isSubscriber ? 'this month' : 'today'}` : ''}.
        {context.truncated && ' This model is large, so some measures were left out of the outline.'} AI answers can be
        wrong: check DAX before you use it.
      </p>
    </div>
  );
}
