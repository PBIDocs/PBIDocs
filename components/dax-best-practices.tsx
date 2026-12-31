"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

type Rule = {
  short: string;
  title: string;
  before: string;
  after: string;
  why: string;
  learn: string;
  learnTitle: string;
  link?: { href: string; text: string };
};

const L = "https://learn.microsoft.com/en-us/dax/best-practices/";

const RULES: Rule[] = [
  {
    short: "DIVIDE",
    title: "Use DIVIDE when the denominator could be zero or blank",
    before:
      "Profit Margin =\nIF (\n    OR ( ISBLANK ( [Sales] ), [Sales] == 0 ),\n    BLANK (),\n    [Profit] / [Sales]\n)",
    after: "Profit Margin =\nDIVIDE ( [Profit], [Sales] )",
    why: "“The DIVIDE function is convenient because it saves your expression from having to first test the denominator value.”",
    learn: "dax-divide-function-operator",
    learnTitle: "DIVIDE function vs. divide operator",
    link: { href: "/docs/dax/divide", text: "DIVIDE()" },
  },
  {
    short: "No IFERROR",
    title: "Avoid ISERROR and IFERROR; prevent the error instead",
    before: "Profit Margin =\nIFERROR ( [Profit] / [Sales], BLANK () )",
    after: "Profit Margin =\nDIVIDE ( [Profit], [Sales] )",
    why: "They “can significantly degrade the performance of calculations… because these functions increase the number of storage engine scans required.”",
    learn: "dax-error-functions",
    learnTitle: "Appropriate use of error functions",
    link: { href: "/docs/dax/iferror", text: "IFERROR()" },
  },
  {
    short: "Keep BLANK",
    title: "Don’t convert BLANK to zero",
    before: "Profit Margin =\nDIVIDE ( [Profit], [Sales], 0 )",
    after: "Profit Margin =\nDIVIDE ( [Profit], [Sales] )",
    why: "Visuals “eliminate groupings when summarizations are BLANK.” A 0 keeps every empty product or month in the table, and Microsoft calls these designs inefficient.",
    learn: "dax-avoid-converting-blank",
    learnTitle: "Avoid converting BLANKs to values",
    link: { href: "/docs/dax/blank-vs-zero", text: "BLANK vs Zero" },
  },
  {
    short: "No FILTER arg",
    title: "Pass Boolean filters to CALCULATE, not FILTER on a table",
    before:
      "Red Sales =\nCALCULATE (\n    [Sales],\n    FILTER ( 'Product', 'Product'[Color] = \"Red\" )\n)",
    after:
      "Red Sales =\nCALCULATE (\n    [Sales],\n    KEEPFILTERS ( 'Product'[Color] = \"Red\" )\n)",
    why: "Import tables “are explicitly optimized to efficiently filter columns in this way.” KEEPFILTERS keeps the FILTER version’s behaviour of respecting an existing color filter.",
    learn: "dax-avoid-avoid-filter-as-filter-argument",
    learnTitle: "Avoid using FILTER as a filter argument",
    link: { href: "/docs/dax/keepfilters", text: "KEEPFILTERS()" },
  },
  {
    short: "COUNTROWS",
    title: "Count rows with COUNTROWS, not COUNT",
    before: "Sales Orders =\nCOUNT ( Sales[OrderDate] )",
    after: "Sales Orders =\nCOUNTROWS ( Sales )",
    why: "COUNTROWS “doesn’t consider BLANKs contained in any column of the table,” so a blank OrderDate isn’t silently skipped, and it’s “more efficient.”",
    learn: "dax-countrows",
    learnTitle: "Use COUNTROWS instead of COUNT",
    link: { href: "/docs/dax/countrows", text: "COUNTROWS()" },
  },
  {
    short: "SELECTEDVALUE",
    title: "Use SELECTEDVALUE instead of HASONEVALUE + VALUES",
    before:
      'Australian Sales Tax =\nIF (\n    HASONEVALUE ( Customer[Country-Region] ),\n    IF ( VALUES ( Customer[Country-Region] ) = "Australia", [Sales] * 0.10 )\n)',
    after:
      'Australian Sales Tax =\nIF ( SELECTEDVALUE ( Customer[Country-Region] ) = "Australia", [Sales] * 0.10 )',
    why: "Without the HASONEVALUE guard, “comparing a table of multiple rows to a scalar value results in an error.” SELECTEDVALUE does both jobs in one call.",
    learn: "dax-selectedvalue",
    learnTitle: "Use SELECTEDVALUE instead of VALUES",
    link: { href: "/docs/dax/selectedvalue", text: "SELECTEDVALUE()" },
  },
  {
    short: "Variables",
    title: "Store a repeated expression in a variable",
    before:
      "Sales YoY Growth % =\nDIVIDE (\n    [Sales] - CALCULATE ( [Sales], PARALLELPERIOD ( 'Date'[Date], -12, MONTH ) ),\n    CALCULATE ( [Sales], PARALLELPERIOD ( 'Date'[Date], -12, MONTH ) )\n)",
    after:
      "Sales YoY Growth % =\nVAR SalesPriorYear =\n    CALCULATE ( [Sales], PARALLELPERIOD ( 'Date'[Date], -12, MONTH ) )\nRETURN\n    DIVIDE ( [Sales] - SalesPriorYear, SalesPriorYear )",
    why: "The first version “requires Power BI to evaluate the same expression twice.” Variables can also replace EARLIER, which modelers “found difficult to understand and use.”",
    learn: "dax-variables",
    learnTitle: "Use variables to improve your DAX formulas",
    link: { href: "/docs/dax/variables", text: "Variables" },
  },
  {
    short: "References",
    title: "Qualify columns with their table; never qualify measures",
    before: "Profit =\n[Sales] - [Cost]   -- are these columns or measures?",
    after:
      "Profit =\nOrders[Sales] - Orders[Cost]   -- columns: always Table[Column]\n\nMargin % =\nDIVIDE ( [Profit], [Revenue] )   -- measures: never Table[Measure]",
    why: "Then a reader can tell a column from a measure at a glance, and a qualified measure reference “will break” if you move the measure to another home table.",
    learn: "dax-column-measure-references",
    learnTitle: "Column and measure references",
  },
];

export function DaxBestPractices() {
  const [i, setI] = useState(0);
  const [after, setAfter] = useState(false);
  const r = RULES[i];

  return (
    <div
      id="dax-best-practices"
      className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5"
    >
      <p className="mb-3 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        Microsoft’s eight DAX best practices
      </p>

      <div className="mb-4 flex flex-wrap gap-1.5">
        {RULES.map((rule, j) => (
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
          href={L + r.learn}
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
