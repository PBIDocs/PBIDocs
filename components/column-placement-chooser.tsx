"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

type Verdict = "pq" | "dax" | "either" | "source";

const COLUMNS: {
  name: string;
  verdict: Verdict;
  why: string;
  m?: string;
  dax?: string;
  sql?: string;
}[] = [
  {
    name: "Line total = Qty × Price",
    verdict: "pq",
    why: "Arithmetic on the same row. Power Query computes it before load, and Microsoft prefers custom columns where possible: DAX calculated columns typically compress less well.",
    m: 'Table.AddColumn(Sales, "Line Total", each [Qty] * [Price], type number)',
    dax: "Line Total = Sales[Qty] * Sales[Price]",
  },
  {
    name: "Order size band (Small / Large)",
    verdict: "pq",
    why: "A category from one value in the row. Nothing here needs the model, so it belongs in Power Query.",
    m: 'Table.AddColumn(Sales, "Size", each if [Amount] >= 1000 then "Large" else "Small", type text)',
    dax: 'Size = IF ( Sales[Amount] >= 1000, "Large", "Small" )',
  },
  {
    name: "Customer region on each sale",
    verdict: "either",
    why: "Both work. A merge in Power Query stores the value as a normal column. RELATED is one line in DAX. Often the best answer is neither: leave Region in Customer and let the relationship filter it.",
    m: 'Table.ExpandTableColumn(Table.NestedJoin(Sales, "CustomerID", Customer, "CustomerID", "C", JoinKind.LeftOuter), "C", {"Region"})',
    dax: "Region = RELATED ( Customer[Region] )",
  },
  {
    name: "Customer segment by total sales",
    verdict: "dax",
    why: "It evaluates a measure for each customer. Microsoft: calculated columns are the better choice “when the formula involves evaluating measures.”",
    dax: 'Segment = IF ( [Total Sales] >= 50000, "Key", "Standard" )',
  },
  {
    name: "Rank of each product by [Total Sales]",
    verdict: "dax",
    why: "It ranks by a measure, so it needs the loaded model. (A fixed rank on one column could be built in Power Query instead, by sorting and adding an index.)",
    dax: "Sales Rank = RANKX ( ALL ( 'Product' ), [Total Sales] )",
  },
  {
    name: "Manager path in an org chart",
    verdict: "dax",
    why: "PATH is DAX-only modelling functionality, the second case where Microsoft says a calculated column can be the better choice.",
    dax: "Path = PATH ( Employee[EmployeeID], Employee[ManagerID] )",
  },
  {
    name: "Any column, from a SQL database",
    verdict: "source",
    why: "Further upstream still. Microsoft suggests the calculation “can be defined in the SQL statement” or materialized in the source, so Power BI just loads it.",
    sql: "SELECT OrderID, Qty, Price, Qty * Price AS LineTotal FROM dbo.Sales",
  },
];

const LABEL: Record<Verdict, string> = {
  pq: "Power Query custom column",
  dax: "DAX calculated column",
  either: "Either one works",
  source: "In the source (SQL)",
};

export function ColumnPlacementChooser() {
  const [i, setI] = useState(0);
  const c = COLUMNS[i];

  return (
    <div
      id="column-placement-chooser"
      className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5"
    >
      <p className="mb-3 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        Pick a column you want to add
      </p>
      <div className="mb-4 flex flex-wrap gap-1.5">
        {COLUMNS.map((col, j) => (
          <button
            key={col.name}
            type="button"
            onClick={() => setI(j)}
            aria-pressed={i === j}
            className={cn(
              "rounded-full border px-2.5 py-1 text-xs transition-colors",
              i === j
                ? "border-fd-primary bg-fd-primary/15 font-semibold text-fd-primary"
                : "border-fd-border bg-fd-background text-fd-muted-foreground hover:text-fd-foreground",
            )}
          >
            {col.name}
          </button>
        ))}
      </div>

      <div
        className={cn(
          "rounded-lg border p-3",
          c.verdict === "pq" && "border-emerald-500/50 bg-emerald-500/5",
          c.verdict === "dax" && "border-violet-500/50 bg-violet-500/5",
          c.verdict === "either" && "border-amber-500/50 bg-amber-500/5",
          c.verdict === "source" && "border-sky-500/50 bg-sky-500/5",
        )}
      >
        <p className="text-[11px] font-semibold tracking-wider text-fd-muted-foreground uppercase">
          Put it in
        </p>
        <p
          className={cn(
            "mb-1 text-base font-bold",
            c.verdict === "pq" && "text-emerald-700 dark:text-emerald-400",
            c.verdict === "dax" && "text-violet-700 dark:text-violet-400",
            c.verdict === "either" && "text-amber-700 dark:text-amber-400",
            c.verdict === "source" && "text-sky-700 dark:text-sky-400",
          )}
        >
          {LABEL[c.verdict]}
        </p>
        <p className="mb-3 text-xs text-fd-muted-foreground">{c.why}</p>

        <div className="space-y-2">
          {c.sql && <Code label="SQL" code={c.sql} />}
          {c.m && (
            <Code
              label="Power Query M"
              code={c.m}
              muted={c.verdict === "dax"}
            />
          )}
          {c.dax && (
            <Code label="DAX" code={c.dax} muted={c.verdict === "pq"} />
          )}
          {!c.m && c.verdict === "dax" && (
            <p className="text-[11px] text-fd-muted-foreground">
              No Power Query version: it needs the loaded model (measures, the
              whole table, or DAX-only functions).
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function Code({
  label,
  code,
  muted,
}: {
  label: string;
  code: string;
  muted?: boolean;
}) {
  return (
    <div className={cn(muted && "opacity-60")}>
      <p className="mb-0.5 text-[10px] font-semibold tracking-wider text-fd-muted-foreground uppercase">
        {label}
        {muted && " (works, but not the better place)"}
      </p>
      <pre className="overflow-x-auto rounded bg-fd-background p-2 font-mono text-[11px]">
        {code}
      </pre>
    </div>
  );
}
