"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

const MONTHS: { m: string; sales: number }[] = [
  { m: "Jan", sales: 42000 },
  { m: "Feb", sales: 38000 },
  { m: "Mar", sales: 51000 },
  { m: "Apr", sales: 47000 },
];

const STEPS = Array.from({ length: 11 }, (_, i) => Math.round(i * 5) / 100); // 0, 0.05 ... 0.50
const MAX = Math.max(...MONTHS.map((r) => r.sales));

const fmt = (n: number) =>
  n.toLocaleString("en-US", { maximumFractionDigits: 0 });

export function WhatIfPlayground() {
  const [idx, setIdx] = useState(6); // 0.30
  const [cleared, setCleared] = useState(false);

  const selected = STEPS[idx];
  const value = cleared ? 0 : selected;

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="mb-3 text-sm font-semibold">Move the parameter slicer</p>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-[220px_1fr]">
        <div className="space-y-3">
          <div className="rounded-lg border border-fd-border bg-fd-background p-3">
            <p className="text-xs font-semibold text-fd-muted-foreground">
              <Badge n="1" tone="sky" />
              Slicer on &lsquo;Discount percentage&rsquo;
            </p>
            <input
              type="range"
              min={0}
              max={STEPS.length - 1}
              value={idx}
              disabled={cleared}
              onChange={(e) => setIdx(Number(e.target.value))}
              aria-label="Discount percentage"
              className="mt-3 w-full accent-fd-primary disabled:opacity-40"
            />
            <p className="mt-1 font-mono text-sm">
              {cleared ? "no selection" : selected.toFixed(2)}
            </p>
            <label className="mt-2 flex items-center gap-2 text-xs text-fd-muted-foreground">
              <input
                type="checkbox"
                checked={cleared}
                onChange={(e) => setCleared(e.target.checked)}
              />
              Clear the slicer
            </label>
          </div>

          <div className="rounded-lg border border-fd-border bg-fd-background p-3">
            <p className="text-xs font-semibold text-fd-muted-foreground">
              <Badge n="2" tone="violet" />
              Discount percentage Value
            </p>
            <p
              className={cn(
                "mt-1 font-mono text-2xl font-semibold",
                cleared
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-fd-foreground",
              )}
            >
              {value.toFixed(2)}
            </p>
            <p className="mt-1 text-xs text-fd-muted-foreground">
              {cleared
                ? "Nothing selected, so SELECTEDVALUE returns its alternate result (0 here)."
                : "One value selected, so SELECTEDVALUE returns it."}
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-fd-border bg-fd-background p-3">
          <p className="text-xs font-semibold text-fd-muted-foreground">
            <Badge n="3" tone="emerald" />
            SalesAmount vs Sales after Discount
          </p>
          <div className="mt-3 space-y-3">
            {MONTHS.map((r) => {
              const after = r.sales - r.sales * value;
              return (
                <div key={r.m}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-medium">{r.m}</span>
                    <span className="font-mono text-fd-muted-foreground">
                      {fmt(r.sales)} →{" "}
                      <span className="text-fd-foreground">{fmt(after)}</span>
                    </span>
                  </div>
                  <div className="h-2.5 rounded bg-fd-muted">
                    <div
                      className="h-2.5 rounded bg-sky-500/50"
                      style={{ width: `${(r.sales / MAX) * 100}%` }}
                    />
                  </div>
                  <div className="mt-1 h-2.5 rounded bg-fd-muted">
                    <div
                      className="h-2.5 rounded bg-emerald-500 transition-[width] duration-300"
                      style={{ width: `${(after / MAX) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-fd-muted-foreground">
            The parameter table has no relationship to Sales, so it filters
            nothing. The measure only reads the selected number and multiplies
            by it.
          </p>
        </div>
      </div>
    </div>
  );
}

function Badge({ n, tone }: { n: string; tone: "sky" | "violet" | "emerald" }) {
  const tones = {
    sky: "bg-sky-500/15 text-sky-600 dark:text-sky-400",
    violet: "bg-violet-500/15 text-violet-600 dark:text-violet-400",
    emerald: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  };
  return (
    <span
      className={cn(
        "mr-1.5 inline-flex size-5 items-center justify-center rounded-full text-[11px] font-bold",
        tones[tone],
      )}
    >
      {n}
    </span>
  );
}
