'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { ReferenceFunction } from '@/lib/dax-function-reference';

// A searchable, category-filtered grid of function cards. Used by /dax-functions and /m-functions.
export function FunctionReference({
  functions,
  categories,
  requestUrl,
  placeholder,
  searchLabel,
  upperCaseRequest = true,
}: {
  functions: ReferenceFunction[];
  categories: string[];
  requestUrl: string;
  placeholder: string;
  searchLabel: string;
  upperCaseRequest?: boolean;
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string | null>(null);

  const q = query.trim().toLowerCase();
  const matches = useMemo(
    () =>
      functions.filter(
        (f) =>
          (!category || f.category === category) &&
          (!q || f.name.toLowerCase().includes(q) || f.description.toLowerCase().includes(q) || f.syntax.toLowerCase().includes(q)),
      ),
    [q, category, functions],
  );
  const counts = useMemo(() => {
    const c = new Map<string, number>();
    for (const f of functions) c.set(f.category, (c.get(f.category) ?? 0) + 1);
    return c;
  }, [functions]);
  const groups = categories.map((cat) => ({ cat, items: matches.filter((f) => f.category === cat) })).filter((g) => g.items.length);

  return (
    <div>
      <div className="mx-auto max-w-2xl">
        <label className="relative block">
          <span className="sr-only">{searchLabel}</span>
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-fd-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className="w-full rounded-full border border-fd-border bg-fd-card py-3 pr-4 pl-11 text-sm outline-none placeholder:text-fd-muted-foreground focus-visible:ring-2 focus-visible:ring-fd-ring"
          />
        </label>
      </div>

      <div className="mt-6 flex flex-wrap justify-center gap-2 lg:hidden">
        <button
          type="button"
          onClick={() => setCategory(null)}
          className={cn('rounded-full border px-3 py-1 text-xs', !category ? 'border-fd-primary bg-fd-primary/10 text-fd-primary' : 'border-fd-border text-fd-muted-foreground')}
        >
          All
        </button>
        {categories.filter((c) => counts.get(c)).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(category === c ? null : c)}
            className={cn(
              'rounded-full border px-3 py-1 text-xs',
              category === c ? 'border-fd-primary bg-fd-primary/10 text-fd-primary' : 'border-fd-border text-fd-muted-foreground',
            )}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[13rem_1fr]">
        <nav aria-label="Categories" className="hidden lg:block">
          <ul className="sticky top-24 space-y-0.5 text-sm">
            <li>
              <button
                type="button"
                onClick={() => setCategory(null)}
                className={cn(
                  'flex w-full justify-between rounded-md px-3 py-1.5 text-left transition-colors',
                  !category ? 'bg-fd-primary/10 text-fd-primary' : 'text-fd-muted-foreground hover:text-fd-foreground',
                )}
              >
                All functions <span className="font-mono text-xs">{functions.length}</span>
              </button>
            </li>
            {categories.filter((c) => counts.get(c)).map((c) => (
              <li key={c}>
                <button
                  type="button"
                  onClick={() => setCategory(category === c ? null : c)}
                  className={cn(
                    'flex w-full justify-between rounded-md px-3 py-1.5 text-left transition-colors',
                    category === c ? 'bg-fd-primary/10 text-fd-primary' : 'text-fd-muted-foreground hover:text-fd-foreground',
                  )}
                >
                  {c} <span className="font-mono text-xs">{counts.get(c)}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0">
          {groups.length ? (
            <div className="space-y-12">
              {groups.map(({ cat, items }) => (
                <section key={cat} id={cat.toLowerCase().replace(/\s+/g, '-')}>
                  <h2 className="mb-4 text-xl font-semibold">{cat}</h2>
                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {items.map((f) => (
                      <Link
                        key={f.name}
                        href={f.href}
                        className="group flex min-w-0 flex-col gap-1.5 rounded-xl border border-fd-border bg-fd-card p-4 transition-colors hover:border-fd-primary/50"
                      >
                        <span className="font-mono text-sm font-semibold text-fd-primary">{f.name}</span>
                        <span className="truncate font-mono text-[11px] text-fd-muted-foreground" title={f.syntax}>
                          {f.syntax}
                        </span>
                        <span className="text-sm text-fd-muted-foreground">{f.description}</span>
                      </Link>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-fd-border p-8 text-center">
              <p className="font-medium">
                No PBIDocs page for <span className="font-mono">{query.trim()}</span> yet.
              </p>
              <p className="mt-2 text-sm text-fd-muted-foreground">
                New function pages are added every few weeks, starting with the ones people ask for.
              </p>
              <a
                href={`${requestUrl}${encodeURIComponent(`Function request: ${upperCaseRequest ? query.trim().toUpperCase() : query.trim()}`)}`}
                className="mt-4 inline-block rounded-full border border-fd-primary/50 px-4 py-1.5 text-sm text-fd-primary hover:bg-fd-primary/10"
                target="_blank"
                rel="noopener noreferrer"
              >
                Request a page for it
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
