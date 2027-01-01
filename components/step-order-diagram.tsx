"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { cn } from "@/lib/cn";

type StepId = "promote" | "rename" | "type" | "filter";

const STEPS: Record<StepId, { name: string; m: string }> = {
  promote: { name: "Promoted Headers", m: "Table.PromoteHeaders(…)" },
  rename: {
    name: "Renamed Columns",
    m: 'Table.RenameColumns(…, {{"Amt", "Sales"}})',
  },
  type: {
    name: "Changed Type",
    m: 'Table.TransformColumnTypes(…, {{"Sales", type number}})',
  },
  filter: {
    name: "Filtered Rows",
    m: "Table.SelectRows(…, each [Sales] > 100)",
  },
};

const START: StepId[] = ["promote", "rename", "type", "filter"];

type State = { cols: string[]; salesIsNumber: boolean };

function run(order: StepId[]) {
  let state: State = { cols: ["Column1", "Column2"], salesIsNumber: false };
  const results: { id: StepId; ok: boolean; error?: string }[] = [];
  let failed = false;
  for (const id of order) {
    if (failed) {
      results.push({ id, ok: false });
      continue;
    }
    let error: string | undefined;
    if (id === "promote") {
      state = { ...state, cols: ["Region", "Amt"] };
    } else if (id === "rename") {
      if (!state.cols.includes("Amt"))
        error = "Expression.Error: The column 'Amt' of the table wasn't found.";
      else
        state = {
          ...state,
          cols: state.cols.map((c) => (c === "Amt" ? "Sales" : c)),
        };
    } else if (id === "type") {
      if (!state.cols.includes("Sales"))
        error =
          "Expression.Error: The column 'Sales' of the table wasn't found.";
      else state = { ...state, salesIsNumber: true };
    } else if (id === "filter") {
      if (!state.cols.includes("Sales"))
        error =
          "Expression.Error: The field 'Sales' of the record wasn't found.";
      else if (!state.salesIsNumber)
        error =
          "Expression.Error: We cannot apply operator > to types Text and Number.";
    }
    if (error) failed = true;
    results.push({ id, ok: !error, error });
  }
  return { results, state, failed };
}

export function StepOrderDiagram() {
  const [order, setOrder] = useState<StepId[]>(START);
  const { results, state, failed } = run(order);
  const firstError = results.find((r) => r.error);

  function move(i: number, d: -1 | 1) {
    const j = i + d;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[i], next[j]] = [next[j], next[i]];
    setOrder(next);
  }

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold">Move a step and see what breaks</p>
        <button
          type="button"
          onClick={() => setOrder(START)}
          className="rounded-full border border-fd-border bg-fd-background px-3 py-1 text-xs hover:bg-fd-accent"
        >
          Reset order
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="rounded-lg border border-fd-border bg-fd-background p-3">
          <p className="mb-2 text-xs font-semibold text-fd-muted-foreground">
            <Badge n="1" cls="bg-sky-500/15 text-sky-600 dark:text-sky-400" />
            Applied Steps
          </p>
          <ol className="space-y-1.5 text-sm">
            <li className="rounded-md border border-fd-border px-2.5 py-1.5 text-fd-muted-foreground">
              Source{" "}
              <span className="text-xs">(headers are in the first row)</span>
            </li>
            {results.map((r, i) => (
              <li
                key={r.id}
                className={cn(
                  "flex items-center gap-2 rounded-md border px-2.5 py-1.5",
                  r.error
                    ? "border-red-500/50 bg-red-500/10"
                    : r.ok
                      ? "border-fd-border"
                      : "border-fd-border opacity-50",
                )}
              >
                <div className="min-w-0 flex-1">
                  <p
                    className={cn(
                      "font-medium",
                      r.error && "text-red-600 dark:text-red-400",
                    )}
                  >
                    {STEPS[r.id].name}
                  </p>
                  <p className="truncate font-mono text-[11px] text-fd-muted-foreground">
                    {STEPS[r.id].m}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => move(i, -1)}
                  disabled={i === 0}
                  aria-label={`Move ${STEPS[r.id].name} up`}
                  className="rounded p-1 hover:bg-fd-accent disabled:opacity-30"
                >
                  <ArrowUp className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => move(i, 1)}
                  disabled={i === results.length - 1}
                  aria-label={`Move ${STEPS[r.id].name} down`}
                  className="rounded p-1 hover:bg-fd-accent disabled:opacity-30"
                >
                  <ArrowDown className="size-3.5" />
                </button>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-lg border border-fd-border bg-fd-background p-3">
          <p className="mb-2 text-xs font-semibold text-fd-muted-foreground">
            <Badge
              n="2"
              cls="bg-violet-500/15 text-violet-600 dark:text-violet-400"
            />
            Result
          </p>
          {failed && firstError ? (
            <>
              <p className="rounded-md bg-red-500/10 p-2 font-mono text-xs text-red-700 dark:text-red-300">
                {firstError.error}
              </p>
              <p className="mt-2 text-xs text-fd-muted-foreground">
                <b>{STEPS[firstError.id].name}</b> expects something an earlier
                step hasn&apos;t produced yet. Every step after it fails too,
                because each step reads the one before it.
              </p>
            </>
          ) : (
            <>
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-fd-muted-foreground">
                    {state.cols.map((c) => (
                      <th
                        key={c}
                        className={cn(
                          "pb-1 font-medium",
                          c === "Sales" && "text-right",
                        )}
                      >
                        {c}
                        {c === "Sales" && " (number)"}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["North", 150],
                    ["West", 220],
                  ].map(([r, v]) => (
                    <tr key={r} className="border-t border-fd-border">
                      <td className="py-1">{r}</td>
                      <td className="py-1 text-right font-mono">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-2 text-xs text-fd-muted-foreground">
                South (80) was filtered out. Each step found the columns and
                types it needed.
              </p>
            </>
          )}
        </div>
      </div>

      <p className="mt-3 text-xs text-fd-muted-foreground">
        <Badge
          n="3"
          cls="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
        />
        Try moving Changed Type above Renamed Columns, or Filtered Rows above
        Changed Type.
      </p>
    </div>
  );
}

function Badge({ n, cls }: { n: string; cls: string }) {
  return (
    <span
      className={cn(
        "mr-1.5 inline-flex size-5 items-center justify-center rounded-full text-[11px] font-bold",
        cls,
      )}
    >
      {n}
    </span>
  );
}
