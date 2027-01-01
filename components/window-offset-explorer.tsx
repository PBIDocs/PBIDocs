"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

const ROWS = [
  { label: "Oct 2025", year: 2025, sales: 80 },
  { label: "Nov 2025", year: 2025, sales: 95 },
  { label: "Dec 2025", year: 2025, sales: 130 },
  { label: "Jan 2026", year: 2026, sales: 100 },
  { label: "Feb 2026", year: 2026, sales: 120 },
  { label: "Mar 2026", year: 2026, sales: 90 },
];

type Fn = "offset" | "avg" | "running";

const FNS: { key: Fn; label: string; code: string; measure: string }[] = [
  {
    key: "offset",
    label: "Previous month",
    code: "OFFSET(-1, …)",
    measure: "CALCULATE([Total Sales], OFFSET(-1, …))",
  },
  {
    key: "avg",
    label: "3-month average",
    code: "WINDOW(-2, REL, 0, REL, …)",
    measure: "AVERAGEX(WINDOW(-2, REL, 0, REL, …), [Total Sales])",
  },
  {
    key: "running",
    label: "Running total",
    code: "WINDOW(1, ABS, 0, REL, …)",
    measure: "SUMX(WINDOW(1, ABS, 0, REL, …), [Total Sales])",
  },
];

function pick(fn: Fn, i: number, partition: boolean): number[] {
  const start = partition ? ROWS.findIndex((r) => r.year === ROWS[i].year) : 0;
  if (fn === "offset") return i - 1 >= start ? [i - 1] : [];
  if (fn === "avg")
    return Array.from(
      { length: i - Math.max(start, i - 2) + 1 },
      (_, k) => Math.max(start, i - 2) + k,
    );
  return Array.from({ length: i - start + 1 }, (_, k) => start + k);
}

function result(fn: Fn, rows: number[]): string {
  if (rows.length === 0) return "(blank)";
  const vals = rows.map((r) => ROWS[r].sales);
  const sum = vals.reduce((a, b) => a + b, 0);
  if (fn === "avg")
    return (sum / vals.length).toLocaleString("en-US", {
      maximumFractionDigits: 1,
    });
  return String(sum);
}

export function WindowOffsetExplorer() {
  const [fn, setFn] = useState<Fn>("offset");
  const [current, setCurrent] = useState(3);
  const [partition, setPartition] = useState(false);

  const picked = pick(fn, current, partition);
  const meta = FNS.find((f) => f.key === fn)!;

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="mb-3 text-sm font-semibold">Which rows does it read?</p>

      <div
        className="mb-3 flex flex-wrap gap-2"
        role="group"
        aria-label="Measure"
      >
        {FNS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFn(f.key)}
            aria-pressed={fn === f.key}
            className={cn(
              "rounded-full border px-3 py-1 text-sm transition-colors",
              fn === f.key
                ? "border-fd-primary bg-fd-primary text-fd-primary-foreground"
                : "border-fd-border bg-fd-background hover:bg-fd-accent",
            )}
          >
            {f.label}
          </button>
        ))}
        <label className="ml-1 flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={partition}
            onChange={(e) => setPartition(e.target.checked)}
          />
          <span className="font-mono text-xs">
            PARTITIONBY(&apos;Date&apos;[Year])
          </span>
        </label>
      </div>

      <p className="mb-3 font-mono text-xs text-fd-muted-foreground">
        {meta.measure}
      </p>

      <div className="rounded-lg border border-fd-border bg-fd-background p-3">
        <p className="mb-2 text-xs text-fd-muted-foreground">
          Click a month to make it the current row.
        </p>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-fd-muted-foreground">
              <th className="pb-1 font-medium">Year Month</th>
              <th className="pb-1 text-right font-medium">Total Sales</th>
              <th className="pb-1 pl-4 font-medium">Role</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r, i) => {
              const isCur = i === current;
              const isPicked = picked.includes(i);
              const yearBreak =
                partition && i > 0 && ROWS[i - 1].year !== r.year;
              return (
                <tr
                  key={r.label}
                  onClick={() => setCurrent(i)}
                  className={cn(
                    "cursor-pointer border-t border-fd-border transition-colors hover:bg-fd-accent/50",
                    yearBreak && "border-t-2 border-t-amber-500",
                    isPicked && "bg-sky-500/15",
                  )}
                >
                  <td className="py-1.5">
                    <button
                      type="button"
                      onClick={() => setCurrent(i)}
                      aria-pressed={isCur}
                      className={cn("text-left", isCur && "font-semibold")}
                    >
                      {isCur && (
                        <span className="mr-1.5 inline-flex size-5 items-center justify-center rounded-full bg-violet-500/15 text-[11px] font-bold text-violet-600 dark:text-violet-400">
                          1
                        </span>
                      )}
                      {r.label}
                    </button>
                  </td>
                  <td className="py-1.5 text-right font-mono">{r.sales}</td>
                  <td className="py-1.5 pl-4 text-xs">
                    {isPicked && (
                      <span className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-300">
                        <span className="inline-flex size-5 items-center justify-center rounded-full bg-sky-500/15 text-[11px] font-bold">
                          2
                        </span>
                        read by {meta.code.split("(")[0]}
                      </span>
                    )}
                    {isCur && !isPicked && (
                      <span className="text-fd-muted-foreground">
                        current row
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="mt-3 text-sm" aria-live="polite">
        <span className="mr-1.5 inline-flex size-5 items-center justify-center rounded-full bg-emerald-500/15 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
          3
        </span>
        {ROWS[current].label}: <b className="font-mono">{result(fn, picked)}</b>
        {picked.length === 0 && (
          <span className="text-fd-muted-foreground">
            {" "}
            {partition && current > 0
              ? "The partition starts here, so there is no row before it."
              : "There is no row before the first one."}
          </span>
        )}
        {fn === "avg" && picked.length > 0 && picked.length < 3 && (
          <span className="text-fd-muted-foreground">
            {" "}
            The window is cut off at the start, so this averages {
              picked.length
            }{" "}
            month{picked.length === 1 ? "" : "s"}.
          </span>
        )}
      </p>
    </div>
  );
}
