"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

type Action = "start" | "slicer" | "page" | "refresh";

const ACTIONS: { key: Exclude<Action, "start">; label: string }[] = [
  { key: "slicer", label: "Click a slicer" },
  { key: "page", label: "Open the page again" },
  { key: "refresh", label: "Refresh the data" },
];

const TASKS = ["Design", "Build", "Test", "Deploy"];

// Fixed starting values so the server render and the first client render match.
const START_COLUMN = [4, 2, 6, 3];
const START_CARDS: [number, number] = [5, 1];

function roll(): number {
  return 1 + Math.floor(Math.random() * 6);
}

export function RandRecalcDiagram() {
  const [column, setColumn] = useState<number[]>(START_COLUMN);
  const [cards, setCards] = useState<[number, number]>(START_CARDS);
  const [last, setLast] = useState<Action>("start");
  const [changed, setChanged] = useState<{ column: boolean; cards: boolean }>({
    column: false,
    cards: false,
  });

  function act(a: Exclude<Action, "start">) {
    // A measure is evaluated by every query, and each visual sends its own query.
    setCards([roll(), roll()]);
    if (a === "refresh") setColumn(TASKS.map(() => roll()));
    setChanged({ column: a === "refresh", cards: true });
    setLast(a);
  }

  const note: Record<Action, string> = {
    start:
      "Same formula, two places. Pick an action to see which values get drawn again.",
    slicer:
      "Filtering sends new queries, so both cards run the measure again and draw new numbers. The calculated column was stored at refresh and keeps its values.",
    page: "Opening the page queries the model again: new numbers in both cards. The two cards are separate queries, so they rarely match each other. The column is unchanged.",
    refresh:
      "A refresh recalculates the whole column, so every row gets a new roll. The cards draw new numbers too, as they do on every query.",
  };

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="mb-3 text-sm font-semibold">
        When does RANDBETWEEN(1, 6) roll again?
      </p>

      <div
        className="mb-4 flex flex-wrap gap-2"
        role="group"
        aria-label="Report actions"
      >
        {ACTIONS.map((a) => (
          <button
            key={a.key}
            type="button"
            onClick={() => act(a.key)}
            aria-pressed={last === a.key}
            className={cn(
              "rounded-full border px-3 py-1 text-sm transition-colors",
              last === a.key
                ? "border-fd-primary bg-fd-primary text-fd-primary-foreground"
                : "border-fd-border bg-fd-background hover:bg-fd-accent",
            )}
          >
            {a.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-fd-border bg-fd-background p-3">
          <p className="text-xs font-semibold text-fd-muted-foreground">
            <span className="mr-1.5 inline-flex size-5 items-center justify-center rounded-full bg-sky-500/15 text-[11px] font-bold text-sky-600 dark:text-sky-400">
              1
            </span>
            Calculated column
          </p>
          <p className="mt-1 font-mono text-xs">Roll = RANDBETWEEN(1, 6)</p>
          <table className="mt-2 w-full text-sm">
            <tbody>
              {TASKS.map((t, i) => (
                <tr
                  key={t}
                  className="border-t border-fd-border first:border-t-0"
                >
                  <td className="py-1">{t}</td>
                  <td
                    className={cn(
                      "py-1 text-right font-mono font-semibold transition-colors",
                      changed.column
                        ? "text-amber-600 dark:text-amber-400"
                        : "text-fd-foreground",
                    )}
                  >
                    {column[i]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-xs text-fd-muted-foreground">
            {changed.column
              ? "Rolled again: the column was recalculated."
              : "Stored in the model since the last refresh."}
          </p>
        </div>

        <div className="rounded-lg border border-fd-border bg-fd-background p-3">
          <p className="text-xs font-semibold text-fd-muted-foreground">
            <span className="mr-1.5 inline-flex size-5 items-center justify-center rounded-full bg-violet-500/15 text-[11px] font-bold text-violet-600 dark:text-violet-400">
              2
            </span>
            Measure, shown in two cards
          </p>
          <p className="mt-1 font-mono text-xs">
            Random Roll = RANDBETWEEN(1, 6)
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {cards.map((v, i) => (
              <div
                key={i}
                className="rounded-md border border-fd-border p-2 text-center"
              >
                <p className="text-[11px] text-fd-muted-foreground">
                  Card {i === 0 ? "A" : "B"}
                </p>
                <p
                  className={cn(
                    "font-mono text-2xl font-semibold",
                    changed.cards
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-fd-foreground",
                  )}
                >
                  {v}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs text-fd-muted-foreground">
            {changed.cards
              ? "Rolled again: every query runs the measure."
              : "Drawn when the page first loaded."}
          </p>
        </div>
      </div>

      <p className="mt-3 text-sm" aria-live="polite">
        {note[last]}
      </p>
    </div>
  );
}
