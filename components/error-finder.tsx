'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';
import { cn } from '@/lib/cn';
import { AREAS, findErrorGuides } from '@/lib/error-guides';

const areaTitle = (id: string) => AREAS.find((a) => a.id === id)?.title ?? id;

export function ErrorFinder() {
  const [text, setText] = useState('');
  const matches = useMemo(() => findErrorGuides(text), [text]);
  const typed = text.trim().length >= 4;

  return (
    <div className="flex flex-col gap-4">
      <label className="flex flex-col gap-2 text-sm font-medium">
        <span className="inline-flex items-center gap-2">
          <Search className="size-4 text-fd-muted-foreground" />
          Paste the error message
        </span>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={4}
          spellCheck={false}
          placeholder="Expression.Error: The column 'Sales Amount' of the table wasn't found."
          className="w-full resize-y rounded-lg border border-fd-border bg-fd-background px-3 py-2 font-mono text-xs outline-none placeholder:text-fd-muted-foreground/60 focus-visible:ring-2 focus-visible:ring-fd-ring"
        />
        <span className="text-xs font-normal text-fd-muted-foreground">
          The whole message or any part of it. Names of your own tables, columns, and files don&apos;t matter. Matched in
          your browser; nothing is sent anywhere.
        </span>
      </label>

      {typed && (
        <div aria-live="polite">
          {matches.length ? (
            <ul className="flex flex-col gap-3">
              {matches.map(({ guide }, i) => (
                <li key={guide.slug}>
                  <Link
                    href={`/blog/${guide.slug}`}
                    className={cn(
                      'group flex flex-col gap-1.5 rounded-xl border p-4 transition-colors hover:bg-fd-accent/40',
                      i === 0 ? 'border-fd-primary/60 bg-fd-primary/5' : 'border-fd-border',
                    )}
                  >
                    <span className="text-xs text-fd-muted-foreground">
                      {i === 0 ? 'Best match' : 'Also possible'} · {areaTitle(guide.area)}
                    </span>
                    <span className="font-semibold">{guide.title}</span>
                    <span className="line-clamp-2 font-mono text-xs text-fd-muted-foreground">{guide.message}</span>
                    <span className="inline-flex items-center gap-1 text-sm text-fd-primary">
                      Read the fix <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-xl border border-fd-border p-4 text-sm text-fd-muted-foreground">
              No guide matches that message yet. Look through the list below by where the error appeared, or try a
              shorter part of the message, such as the first sentence.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
