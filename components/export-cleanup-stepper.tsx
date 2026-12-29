"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

type Cell = string | null;

const RAW: Cell[][] = [
  ["Sales by Region", "", ""],
  ["Exported 2026-12-01", "", ""],
  ["Region", "Product", "Amount"],
  ["East", "Bolts", "120"],
  ["", "Nuts", "85"],
  ["", "Washers", "64"],
  ["West", "Bolts", "210"],
  ["", "Nuts", "40"],
];

const STEPS = [
  {
    label: "Source",
    code: 'Csv.Document(File.Contents("Sales by Region.csv"))',
  },
  { label: "Skip 2 rows", code: "Table.Skip(Source, 2)" },
  {
    label: "Promote headers",
    code: "Table.PromoteHeaders(Skipped, [PromoteAllScalars = true])",
  },
  {
    label: "Blank → null",
    code: 'Table.ReplaceValue(Promoted, "", null, Replacer.ReplaceValue, {"Region"})',
  },
  { label: "Fill down", code: 'Table.FillDown(Nulls, {"Region"})' },
];

function compute(step: number, skipBlankFix: boolean) {
  let header = ["Column1", "Column2", "Column3"];
  let rows = RAW.map((r) => [...r]);
  if (step >= 1) rows = rows.slice(2);
  if (step >= 2) {
    header = rows[0].map((c) => c ?? "");
    rows = rows.slice(1);
  }
  if (step >= 3 && !skipBlankFix)
    rows = rows.map((r) => [r[0] === "" ? null : r[0], r[1], r[2]]);
  if (step >= 4) {
    let last: Cell = null;
    rows = rows.map((r) => {
      if (r[0] === null) return [last, r[1], r[2]];
      last = r[0];
      return r;
    });
  }
  return { header, rows };
}

export function ExportCleanupStepper() {
  const [step, setStep] = useState(0);
  const [skipBlankFix, setSkipBlankFix] = useState(false);
  const { header, rows } = compute(step, skipBlankFix);
  const filledWrong = step >= 4 && skipBlankFix;

  const note = [
    "What Get Data shows: two title lines above the real headers, and Region typed only on the first row of each group.",
    "Table.Skip drops the two title lines. The real header row is now row 1.",
    "Table.PromoteHeaders turns row 1 into column names.",
    skipBlankFix
      ? 'Skipped. The blank Region cells are empty text (""), not null.'
      : "The blank Region cells were empty text. Now they are null, which is what Fill Down looks for.",
    filledWrong
      ? 'Nothing changed: Table.FillDown only fills null cells, and these are "". Turn the blank-to-null step back on.'
      : "Table.FillDown copies East and West down into the null cells below. Every row now says which region it belongs to.",
  ][step];

  return (
    <div
      id="export-cleanup-stepper"
      className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5"
    >
      <p className="mb-1 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        Cleaning a report-style export, one step at a time
      </p>

      <div className="mb-3 flex flex-wrap items-center gap-1.5">
        {STEPS.map((s, i) => (
          <button
            key={s.label}
            type="button"
            onClick={() => setStep(i)}
            aria-pressed={step === i}
            className={cn(
              "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors",
              step === i
                ? "border-fd-primary bg-fd-primary/15 font-semibold text-fd-primary"
                : i <= step
                  ? "border-fd-border bg-fd-background text-fd-foreground"
                  : "border-fd-border bg-fd-background text-fd-muted-foreground hover:text-fd-foreground",
              i === 3 && skipBlankFix && "line-through opacity-60",
            )}
          >
            <span className="inline-flex size-4 items-center justify-center rounded-full bg-fd-muted text-[10px] font-bold">
              {i + 1}
            </span>
            {s.label}
          </button>
        ))}
        <label className="ml-auto flex cursor-pointer items-center gap-1.5 text-xs text-fd-muted-foreground">
          <input
            type="checkbox"
            checked={skipBlankFix}
            onChange={(e) => setSkipBlankFix(e.target.checked)}
          />
          Skip the blank → null step
        </label>
      </div>

      <p
        className="mb-2 truncate font-mono text-[11px] text-fd-muted-foreground"
        title={STEPS[step].code}
      >
        {STEPS[step].code}
      </p>

      <div className="overflow-x-auto rounded-lg border border-fd-border bg-fd-background">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr>
              {header.map((h, i) => (
                <th
                  key={i}
                  className={cn(
                    "border-b border-fd-border px-2 py-1.5 text-left font-mono font-semibold",
                    step >= 2 && "text-fd-primary",
                  )}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, ri) => (
              <tr key={ri}>
                {r.map((c, ci) => {
                  const filled =
                    ci === 0 &&
                    step >= 4 &&
                    !skipBlankFix &&
                    RAW[ri + 3]?.[0] === "";
                  return (
                    <td
                      key={ci}
                      className={cn(
                        "border-b border-fd-border/50 px-2 py-1 font-mono",
                        c === null && "text-fd-muted-foreground/60 italic",
                        c === "" && "text-amber-600 dark:text-amber-400",
                        filled &&
                          "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
                      )}
                    >
                      {c === null ? "null" : c === "" ? '""' : c}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p
        className={cn(
          "mt-3 rounded px-2.5 py-1.5 text-xs",
          filledWrong
            ? "bg-red-500/15 text-red-700 dark:text-red-400"
            : "bg-fd-secondary text-fd-muted-foreground",
        )}
      >
        {note}
      </p>

      <div className="mt-2 flex justify-end gap-2">
        <button
          type="button"
          disabled={step === 0}
          onClick={() => setStep((s) => s - 1)}
          className="rounded border border-fd-border px-2.5 py-1 text-xs disabled:opacity-40"
        >
          ← Back
        </button>
        <button
          type="button"
          disabled={step === STEPS.length - 1}
          onClick={() => setStep((s) => s + 1)}
          className="rounded border border-fd-primary bg-fd-primary/15 px-2.5 py-1 text-xs font-semibold text-fd-primary disabled:opacity-40"
        >
          Next step →
        </button>
      </div>
    </div>
  );
}
