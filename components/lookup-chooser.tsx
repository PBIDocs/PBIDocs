"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

type Where = "column" | "iterator" | "measure";
type Rel = "active" | "could" | "cant" | "inactive";

const WHERE: { key: Where; label: string; hint: string }[] = [
  {
    key: "column",
    label: "A calculated column",
    hint: "One value per row of the table it lives in.",
  },
  {
    key: "iterator",
    label: "A measure, inside SUMX or FILTER",
    hint: "An iterator gives you a current row.",
  },
  {
    key: "measure",
    label: "A measure, no iterator",
    hint: "A card or a total, filtered by slicers.",
  },
];

const REL: { key: Rel; label: string; hint: string }[] = [
  {
    key: "active",
    label: "Yes, an active many-to-one relationship",
    hint: "From this table to the table with the value.",
  },
  {
    key: "could",
    label: "No, but there could be one",
    hint: "One key column, unique on the lookup side.",
  },
  {
    key: "cant",
    label: "No, and there can’t be a regular one",
    hint: "Matched on several columns, or it would be many-to-many.",
  },
  {
    key: "inactive",
    label: "Yes, but it’s inactive",
    hint: "A second relationship, such as a ship date.",
  },
];

type Answer = {
  pick: string;
  tone: "related" | "lookup" | "other";
  why: string;
  code: string;
};

function answer(where: Where, rel: Rel): Answer {
  if (where === "measure") {
    if (rel === "active" || rel === "could")
      return {
        pick:
          rel === "could"
            ? "Create the relationship, then just aggregate"
            : "No lookup: just aggregate",
        tone: "other",
        why: "A measure has no current row, so RELATED can’t run here. It doesn’t need to: slicer and visual filters flow across the relationship to the other table.",
        code: "Target = SUM ( Targets[Target] )",
      };
    if (rel === "inactive")
      return {
        pick: "CALCULATE with USERELATIONSHIP",
        tone: "other",
        why: "Turn the inactive relationship on for this one measure, and the filters flow across it.",
        code: "Shipped = CALCULATE ( SUM ( Sales[Amount] ), USERELATIONSHIP ( Sales[ShipDate], 'Date'[Date] ) )",
      };
    return {
      pick: "LOOKUPVALUE with SELECTEDVALUE, or TREATAS",
      tone: "lookup",
      why: "With no relationship to follow, take the value the user picked and search for it. TREATAS applies a filter to an unrelated table instead, which also works when several values are selected.",
      code: "Target =\nLOOKUPVALUE (\n    Targets[Target],\n    Targets[Product], SELECTEDVALUE ( 'Product'[Product] )\n)",
    };
  }
  const inIter = where === "iterator";
  if (rel === "active")
    return {
      pick: "RELATED",
      tone: "related",
      why: "The relationship is already there. Microsoft: when a relationship exists, RELATED is “in most cases” more efficient than LOOKUPVALUE.",
      code: inIter
        ? "Revenue = SUMX ( Sales, Sales[Qty] * RELATED ( 'Product'[Price] ) )"
        : "Price = RELATED ( 'Product'[Price] )",
    };
  if (rel === "could")
    return {
      pick: "Create the relationship, then RELATED",
      tone: "related",
      why: "A missing relationship is a modelling gap. Add it in Model view, and every visual can use it too, not only this formula.",
      code: inIter
        ? "Revenue = SUMX ( Sales, Sales[Qty] * RELATED ( PriceList[Price] ) )"
        : "Price = RELATED ( PriceList[Price] )",
    };
  if (rel === "inactive")
    return {
      pick: "LOOKUPVALUE",
      tone: "lookup",
      why: "RELATED follows the active relationship only. LOOKUPVALUE doesn’t need one, so it can match on the other key directly.",
      code: "Ship Month =\nLOOKUPVALUE (\n    'Date'[Month],\n    'Date'[Date], Sales[ShipDate]\n)",
    };
  return {
    pick: "LOOKUPVALUE",
    tone: "lookup",
    why: "It matches on any columns you list, with no relationship, and takes a default for no match. RELATED can’t cross a limited (many-to-many) relationship at all.",
    code: "Rate =\nLOOKUPVALUE (\n    FxRates[Rate],\n    FxRates[Currency], Sales[Currency],\n    FxRates[Month], Sales[Month],\n    1\n)",
  };
}

function Choice<K extends string>({
  options,
  value,
  onChange,
}: {
  options: { key: K; label: string; hint: string }[];
  value: K;
  onChange: (k: K) => void;
}) {
  return (
    <div className="grid gap-1.5 sm:grid-cols-2">
      {options.map((o) => (
        <button
          key={o.key}
          type="button"
          onClick={() => onChange(o.key)}
          aria-pressed={value === o.key}
          className={cn(
            "rounded-lg border px-3 py-2 text-left transition-colors",
            value === o.key
              ? "border-fd-primary bg-fd-primary/10"
              : "border-fd-border bg-fd-background hover:border-fd-primary/50",
          )}
        >
          <span
            className={cn(
              "block text-xs font-semibold",
              value === o.key && "text-fd-primary",
            )}
          >
            {o.label}
          </span>
          <span className="block text-[11px] text-fd-muted-foreground">
            {o.hint}
          </span>
        </button>
      ))}
    </div>
  );
}

export function LookupChooser() {
  const [where, setWhere] = useState<Where>("column");
  const [rel, setRel] = useState<Rel>("active");
  const a = answer(where, rel);

  return (
    <div
      id="lookup-chooser"
      className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5"
    >
      <p className="mb-3 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        Which lookup do I need?
      </p>

      <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold">
        <span className="inline-flex size-5 items-center justify-center rounded-full bg-amber-500 text-[11px] text-white">
          1
        </span>
        Where is the formula?
      </p>
      <Choice options={WHERE} value={where} onChange={setWhere} />

      <p className="mt-4 mb-1.5 flex items-center gap-1.5 text-xs font-semibold">
        <span className="inline-flex size-5 items-center justify-center rounded-full bg-sky-500 text-[11px] text-white">
          2
        </span>
        Is there a relationship to the table with the value?
      </p>
      <Choice options={REL} value={rel} onChange={setRel} />

      <div
        className={cn(
          "mt-4 rounded-lg border p-3",
          a.tone === "related" && "border-emerald-500/50 bg-emerald-500/5",
          a.tone === "lookup" && "border-violet-500/50 bg-violet-500/5",
          a.tone === "other" && "border-sky-500/50 bg-sky-500/5",
        )}
      >
        <p className="text-[11px] font-semibold tracking-wider text-fd-muted-foreground uppercase">
          Use
        </p>
        <p
          className={cn(
            "mb-1 text-base font-bold",
            a.tone === "related" && "text-emerald-700 dark:text-emerald-400",
            a.tone === "lookup" && "text-violet-700 dark:text-violet-400",
            a.tone === "other" && "text-sky-700 dark:text-sky-400",
          )}
        >
          {a.pick}
        </p>
        <p className="mb-2 text-xs text-fd-muted-foreground">{a.why}</p>
        <pre className="overflow-x-auto rounded bg-fd-background p-2 font-mono text-[11px] leading-relaxed">
          {a.code}
        </pre>
      </div>
    </div>
  );
}
