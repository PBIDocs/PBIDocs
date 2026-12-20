'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { AWS_WAITLIST_SOURCE, WAITLIST_API } from '@/lib/aws-costs';

type Status = 'idle' | 'loading' | 'success' | 'error';

// Email sign-up for the AWS costs template. Goes to the askstack waitlist,
// tagged with AWS_WAITLIST_SOURCE so these sign-ups can be counted on their own.
export function AwsCostsSignup() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('loading');
    setError('');
    try {
      const res = await fetch(WAITLIST_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source: AWS_WAITLIST_SOURCE }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setStatus('error');
        setError(data.error ?? 'Something went wrong. Please try again.');
        return;
      }
      setStatus('success');
      setEmail('');
    } catch {
      setStatus('error');
      setError('Something went wrong. Please try again.');
    }
  }

  if (status === 'success') {
    return (
      <p className="text-sm font-medium text-fd-primary" role="status">
        Thanks, you&apos;re on the list. We&apos;ll email you when the template is ready.
      </p>
    );
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <form onSubmit={handleSubmit} className="flex w-full flex-col gap-2 sm:flex-row">
        <label htmlFor="aws-costs-email" className="sr-only">
          Email address
        </label>
        <input
          id="aws-costs-email"
          type="email"
          required
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={status === 'loading'}
          className="w-full rounded-lg border border-fd-border bg-fd-background px-4 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-fd-ring disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={status === 'loading'}
          className="shrink-0 rounded-lg border border-fd-border px-5 py-2 text-sm font-semibold transition-colors hover:bg-fd-accent disabled:opacity-60"
        >
          {status === 'loading' ? 'Adding…' : 'Tell me when it’s ready'}
        </button>
      </form>
      {status === 'error' && (
        <p className="text-sm text-red-500" role="alert">
          {error}
        </p>
      )}
      <p className="text-xs text-fd-muted-foreground/70">
        One email when it&apos;s ready, nothing else.{' '}
        <Link href="/privacy" className="underline hover:text-fd-foreground">
          Privacy policy
        </Link>
      </p>
    </div>
  );
}
