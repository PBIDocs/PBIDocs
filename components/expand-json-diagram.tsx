"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

type Stage = "nested" | "record" | "list";

const ORDERS = [
  {
    id: "A-1",
    customer: { name: "Contoso", city: "Redmond" },
    total: 100,
    lines: ["Bolts", "Nuts", "Washers"],
  },
  {
    id: "A-2",
    customer: { name: "Fabrikam", city: "Tempe" },
    total: 50,
    lines: ["Bolts"],
  },
];

const STAGES: { key: Stage; label: string; code: string }[] = [
  {
    key: "nested",
    label: "After Table.FromRecords",
    code: "Table.FromRecords(Source[orders])",
  },
  {
    key: "record",
    label: "Expand the record",
    code: 'Table.ExpandRecordColumn(Orders, "customer", {"name", "city"}, {"customer.name", "customer.city"})',
  },
  {
    key: "list",
    label: "Expand the list",
    code: 'Table.ExpandListColumn(Customers, "lines")',
  },
];

function Nested({
  children,
  tone,
}: {
  children: string;
  tone: "record" | "list";
}) {
  return (
    <span
      className={cn(
        "rounded px-1.5 py-0.5 text-[10px] font-semibold",
        tone === "record"
          ? "bg-sky-500/15 text-sky-700 dark:text-sky-400"
          : "bg-amber-500/15 text-amber-700 dark:text-amber-400",
      )}
    >
      {children}
    </span>
  );
}

export function ExpandJsonDiagram() {
  const [stage, setStage] = useState<Stage>("nested");
  const expandedRecord = stage !== "nested";
  const expandedList = stage === "list";

  const columns = [
    "id",
    ...(expandedRecord ? ["customer.name", "customer.city"] : ["customer"]),
    "total",
    "lines",
  ];
  const rows = ORDERS.flatMap((o) =>
    (expandedList ? o.lines : [null]).map((line) => ({ o, line })),
  );
  const sum = rows.reduce((a, r) => a + r.o.total, 0);

  return (
    <div
      id="expand-json-diagram"
      className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5"
    >
      <p className="mb-1 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        Records become columns, lists become rows
      </p>
      <p className="mb-3 text-xs text-fd-muted-foreground">
        Two orders from an API. Each has a <Nested tone="record">Record</Nested>{" "}
        for the customer and a <Nested tone="list">List</Nested> of line items.
        The order total is 150.
      </p>

      <div className="mb-3 flex flex-wrap gap-1.5">
        {STAGES.map((s, i) => (
          <button
            key={s.key}
            type="button"
            onClick={() => setStage(s.key)}
            aria-pressed={stage === s.key}
            className={cn(
              "rounded-full border px-2.5 py-1 text-xs transition-colors",
              stage === s.key
                ? "border-fd-primary bg-fd-primary/15 font-semibold text-fd-primary"
                : "border-fd-border bg-fd-background text-fd-muted-foreground hover:text-fd-foreground",
            )}
          >
            {i + 1}. {s.label}
          </button>
        ))}
      </div>

      <p
        className="mb-2 truncate font-mono text-[11px] text-fd-muted-foreground"
        title={STAGES.find((s) => s.key === stage)!.code}
      >
        {STAGES.find((s) => s.key === stage)!.code}
      </p>

      <div className="overflow-x-auto rounded-lg border border-fd-border bg-fd-background">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr>
              {columns.map((c) => (
                <th
                  key={c}
                  className="border-b border-fd-border px-2 py-1.5 text-left font-mono font-semibold whitespace-nowrap"
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ o, line }, i) => (
              <tr
                key={i}
                className={cn(
                  expandedList && o.lines.length > 1 && "bg-amber-500/5",
                )}
              >
                <td className="border-b border-fd-border/50 px-2 py-1 font-mono">
                  {o.id}
                </td>
                {expandedRecord ? (
                  <>
                    <td className="border-b border-fd-border/50 bg-sky-500/10 px-2 py-1 font-mono">
                      {o.customer.name}
                    </td>
                    <td className="border-b border-fd-border/50 bg-sky-500/10 px-2 py-1 font-mono">
                      {o.customer.city}
                    </td>
                  </>
                ) : (
                  <td className="border-b border-fd-border/50 px-2 py-1">
                    <Nested tone="record">Record</Nested>
                  </td>
                )}
                <td
                  className={cn(
                    "border-b border-fd-border/50 px-2 py-1 font-mono",
                    expandedList &&
                      o.lines.length > 1 &&
                      "font-semibold text-red-600 dark:text-red-400",
                  )}
                >
                  {o.total}
                </td>
                <td className="border-b border-fd-border/50 px-2 py-1 font-mono">
                  {expandedList ? (
                    line
                  ) : (
                    <Nested tone="list">{`List (${o.lines.length})`}</Nested>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
        <p className="rounded bg-fd-secondary px-2.5 py-1.5 text-fd-muted-foreground">
          Rows:{" "}
          <span className="font-mono font-semibold text-fd-foreground">
            {rows.length}
          </span>
          {expandedList ? " (one per line item)" : " (one per order)"}
        </p>
        <p
          className={cn(
            "rounded px-2.5 py-1.5",
            sum !== 150
              ? "bg-red-500/15 text-red-700 dark:text-red-400"
              : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
          )}
        >
          SUM of total: <span className="font-mono font-semibold">{sum}</span>
          {sum !== 150 ? " (A-1’s 100 is now on three rows)" : " (correct)"}
        </p>
      </div>
    </div>
  );
}
