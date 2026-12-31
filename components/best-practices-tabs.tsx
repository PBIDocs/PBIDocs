"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

export type BestPracticeRule = {
  short: string;
  title: string;
  before: string;
  after: string;
  why: string;
  learnUrl: string;
  learnTitle: string;
  link?: { href: string; text: string };
};

export function BestPracticesTabs({
  id,
  heading,
  rules,
}: {
  id: string;
  heading: string;
  rules: BestPracticeRule[];
}) {
  const [i, setI] = useState(0);
  const [after, setAfter] = useState(false);
  const r = rules[i];

  return (
    <div
      id={id}
      className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5"
    >
      <p className="mb-3 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        {heading}
      </p>

      <div className="mb-4 flex flex-wrap gap-1.5">
        {rules.map((rule, j) => (
          <button
            key={rule.short}
            type="button"
            onClick={() => {
              setI(j);
              setAfter(false);
            }}
            aria-pressed={i === j}
            className={cn(
              "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors",
              i === j
                ? "border-fd-primary bg-fd-primary/15 font-semibold text-fd-primary"
                : "border-fd-border bg-fd-background text-fd-muted-foreground hover:text-fd-foreground",
            )}
          >
            <span className="inline-flex size-4 items-center justify-center rounded-full bg-fd-muted text-[10px] font-bold">
              {j + 1}
            </span>
            {rule.short}
          </button>
        ))}
      </div>

      <p className="mb-2 text-sm font-semibold">{r.title}</p>

      <div className="mb-2 inline-flex rounded-lg border border-fd-border bg-fd-background p-0.5 text-xs">
        {(["Before", "After"] as const).map((label) => {
          const on = (label === "After") === after;
          return (
            <button
              key={label}
              type="button"
              onClick={() => setAfter(label === "After")}
              aria-pressed={on}
              className={cn(
                "rounded-md px-3 py-1 font-semibold transition-colors",
                on &&
                  label === "Before" &&
                  "bg-red-500/15 text-red-700 dark:text-red-400",
                on &&
                  label === "After" &&
                  "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
                !on && "text-fd-muted-foreground",
              )}
            >
              {label}
            </button>
          );
        })}
      </div>

      <pre
        className={cn(
          "mb-3 overflow-x-auto rounded-lg border bg-fd-background p-3 font-mono text-xs leading-relaxed",
          after ? "border-emerald-500/40" : "border-red-500/40",
        )}
      >
        {after ? r.after : r.before}
      </pre>

      <p className="mb-2 text-xs text-fd-muted-foreground">{r.why}</p>
      <p className="text-[11px] text-fd-muted-foreground">
        Microsoft:{" "}
        <a
          href={r.learnUrl}
          className="underline underline-offset-2 hover:text-fd-foreground"
          rel="noopener"
        >
          {r.learnTitle}
        </a>
        {r.link && (
          <>
            {" · "}PBIDocs:{" "}
            <a
              href={r.link.href}
              className="underline underline-offset-2 hover:text-fd-foreground"
            >
              {r.link.text}
            </a>
          </>
        )}
      </p>
    </div>
  );
}
