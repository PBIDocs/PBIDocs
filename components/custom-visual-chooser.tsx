"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

type Need =
  | "inRow"
  | "crossFilter"
  | "certifiedTenant"
  | "noNewLanguage"
  | "anyChart"
  | "future";

const NEEDS: { key: Need; label: string }[] = [
  { key: "inRow", label: "It sits inside a table or card row" },
  { key: "crossFilter", label: "Clicking it must filter other visuals" },
  { key: "certifiedTenant", label: "Our tenant allows certified visuals only" },
  { key: "noNewLanguage", label: "No new language beyond DAX" },
  { key: "anyChart", label: "Any chart shape I can design" },
  { key: "future", label: "Still works in the Service after May 2027" },
];

type Verdict = "yes" | "no" | "depends";

const OPTIONS: {
  name: string;
  what: string;
  fit: Record<Need, [Verdict, string]>;
}[] = [
  {
    name: "Core visuals, used creatively",
    what: "Formatting tricks on built-in visuals: reference lines, error bars, small multiples, conditional formatting.",
    fit: {
      inRow: [
        "depends",
        "Data bars and icons via conditional formatting; not free-form graphics.",
      ],
      crossFilter: ["yes", "Built-in visuals cross-filter as usual."],
      certifiedTenant: ["yes", "Built-in, so the setting doesn't apply."],
      noNewLanguage: ["yes", "Only the Format pane."],
      anyChart: ["no", "Limited to what the formatting options allow."],
      future: ["yes", "Built-in visuals."],
    },
  },
  {
    name: "AppSource visual",
    what: "A ready-made custom visual from AppSource, free or paid.",
    fit: {
      inRow: ["depends", "Depends on the visual."],
      crossFilter: ["depends", "Depends on the visual."],
      certifiedTenant: ["depends", "Only if that visual is certified."],
      noNewLanguage: ["yes", "Configure it in the Format pane."],
      anyChart: ["no", "Only the options its developer built."],
      future: ["yes", "Not affected by the R and Python retirement."],
    },
  },
  {
    name: "SVG in a DAX measure",
    what: "A measure returns an SVG image, drawn by tables, matrices and the new card.",
    fit: {
      inRow: ["yes", "This is what it's best at."],
      crossFilter: [
        "depends",
        "The table it sits in still filters on row click; the image itself isn't clickable.",
      ],
      certifiedTenant: ["yes", "Native image support, no custom visual."],
      noNewLanguage: ["yes", "DAX plus SVG markup in a string."],
      anyChart: [
        "depends",
        "Any shape, but it becomes long, hard-to-maintain DAX.",
      ],
      future: ["yes", "Native Image URL support."],
    },
  },
  {
    name: "Deneb (Vega / Vega-Lite)",
    what: "A free, certified custom visual where you write a Vega or Vega-Lite specification.",
    fit: {
      inRow: ["no", "It's a whole visual, not a cell."],
      crossFilter: [
        "yes",
        "Supports tooltips, cross-filtering and drill-through.",
      ],
      certifiedTenant: ["yes", "Certified by Microsoft."],
      noNewLanguage: ["no", "You learn the Vega or Vega-Lite JSON grammar."],
      anyChart: ["yes", "A full visualization grammar."],
      future: ["yes", "Not affected by the R and Python retirement."],
    },
  },
  {
    name: "Python or R visual",
    what: "A script draws a static image with libraries such as Matplotlib or ggplot2.",
    fit: {
      inRow: ["no", "It's a whole visual."],
      crossFilter: [
        "no",
        "The image isn't interactive and can't cross-filter.",
      ],
      certifiedTenant: [
        "depends",
        "A built-in visual type, but the Service runs it only in Fabric regions.",
      ],
      noNewLanguage: ["no", "Python or R, installed locally."],
      anyChart: ["yes", "Anything the libraries can plot."],
      future: ["no", "Microsoft retires R and Python visuals in May 2027."],
    },
  },
  {
    name: "Your own custom visual (SDK)",
    what: "Build a .pbiviz visual with the Power BI visuals tools.",
    fit: {
      inRow: ["no", "It's a whole visual."],
      crossFilter: ["yes", "If you build it in."],
      certifiedTenant: ["depends", "Only if it's certified."],
      noNewLanguage: ["no", "A web development project."],
      anyChart: ["yes", "Anything you can code."],
      future: ["yes", "Not affected by the R and Python retirement."],
    },
  },
];

const badge: Record<Verdict, string> = {
  yes: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  depends: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  no: "bg-red-500/15 text-red-700 dark:text-red-300",
};
const symbol: Record<Verdict, string> = { yes: "✓", depends: "~", no: "✗" };

export function CustomVisualChooser() {
  const [needs, setNeeds] = useState<Need[]>(["inRow"]);

  const toggle = (n: Need) =>
    setNeeds((prev) =>
      prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n],
    );

  const scored = OPTIONS.map((o) => {
    const v = needs.map((n) => o.fit[n][0]);
    const out = v.includes("no");
    const maybe = !out && v.includes("depends");
    return { ...o, out, maybe };
  });

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="mb-1 text-sm font-semibold">Tick what the visual needs</p>
      <p className="mb-3 text-xs text-fd-muted-foreground">
        <span className="mr-1.5 inline-flex size-5 items-center justify-center rounded-full bg-sky-500/15 text-[11px] font-bold text-sky-600 dark:text-sky-400">
          1
        </span>
        Options that fail a need fade out, with the reason.
      </p>
      <div className="mb-4 flex flex-wrap gap-2">
        {NEEDS.map((n) => (
          <button
            key={n.key}
            type="button"
            onClick={() => toggle(n.key)}
            aria-pressed={needs.includes(n.key)}
            className={cn(
              "rounded-full border px-3 py-1 text-sm transition-colors",
              needs.includes(n.key)
                ? "border-fd-primary bg-fd-primary text-fd-primary-foreground"
                : "border-fd-border bg-fd-background hover:bg-fd-accent",
            )}
          >
            {n.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {scored.map((o) => (
          <div
            key={o.name}
            className={cn(
              "rounded-lg border p-3 transition-opacity",
              o.out
                ? "border-fd-border opacity-45"
                : o.maybe
                  ? "border-amber-500/50 bg-fd-background"
                  : "border-emerald-500/50 bg-fd-background",
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold">{o.name}</p>
              <span
                className={cn(
                  "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold",
                  o.out ? badge.no : o.maybe ? badge.depends : badge.yes,
                )}
              >
                {o.out ? "ruled out" : o.maybe ? "check first" : "fits"}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-fd-muted-foreground">{o.what}</p>
            {needs.length > 0 && (
              <div className="mt-2 space-y-1">
                {needs.map((n) => {
                  const [v, why] = o.fit[n];
                  return (
                    <div key={n} className="flex gap-1.5 text-xs">
                      <span
                        className={cn(
                          "inline-flex size-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                          badge[v],
                        )}
                      >
                        {symbol[v]}
                      </span>
                      <span>{why}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      <p className="mt-3 text-xs text-fd-muted-foreground">
        <span className="mr-1.5 inline-flex size-5 items-center justify-center rounded-full bg-emerald-500/15 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
          2
        </span>
        If several fit, take the simplest one: every step down this list costs
        more to build and to maintain.
      </p>
    </div>
  );
}
