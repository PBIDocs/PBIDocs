"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

const PRODUCTS = [
  { key: 1001, name: "Trail Tire", category: "Bikes" },
  { key: 1002, name: "Road Tire", category: "Bikes" },
  { key: 1003, name: "Helmet", category: "Gear" },
];

const SALES = [
  { product: 1001, qty: 5 },
  { product: 1001, qty: 3 },
  { product: 1002, qty: 8 },
  { product: 1003, qty: 2 },
  { product: 1002, qty: 4 },
];

type Step = "before" | "missed" | "done";

export function FlatVsStarDiagram() {
  const [step, setStep] = useState<Step>("before");

  // In the flat table, the rename is applied row by row; "missed" leaves the last Bikes row behind.
  const flatCategory = (rowIndex: number, original: string) => {
    if (original !== "Bikes" || step === "before") return original;
    if (step === "missed" && rowIndex === 4) return "Bikes";
    return "Cycling";
  };
  const starCategory = (c: string) =>
    c === "Bikes" && step !== "before" ? "Cycling" : c;

  const flatRows = SALES.map((s, i) => {
    const p = PRODUCTS.find((x) => x.key === s.product)!;
    return {
      ...s,
      name: p.name,
      category: flatCategory(i, p.category),
      touched: p.category === "Bikes",
    };
  });
  const flatEdits = flatRows.filter((r) => r.touched).length;

  const totals = new Map<string, number>();
  for (const r of flatRows)
    totals.set(r.category, (totals.get(r.category) ?? 0) + r.qty);

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="mb-3 text-sm font-semibold">
        Rename the Bikes category to Cycling
      </p>
      <div
        className="mb-4 flex flex-wrap gap-2"
        role="group"
        aria-label="Rename"
      >
        {(
          [
            ["before", "Before"],
            ["missed", "Rename, miss one flat row"],
            ["done", "Rename everywhere"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setStep(k)}
            aria-pressed={step === k}
            className={cn(
              "rounded-full border px-3 py-1 text-sm transition-colors",
              step === k
                ? "border-fd-primary bg-fd-primary text-fd-primary-foreground"
                : "border-fd-border bg-fd-background hover:bg-fd-accent",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-fd-border bg-fd-background p-3">
          <p className="mb-2 text-xs font-semibold text-fd-muted-foreground">
            <Badge
              n="1"
              cls="bg-amber-500/15 text-amber-600 dark:text-amber-400"
            />
            One flat SalesData table
          </p>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-fd-muted-foreground">
                <th className="pb-1 font-medium">Product</th>
                <th className="pb-1 font-medium">Category</th>
                <th className="pb-1 text-right font-medium">Qty</th>
              </tr>
            </thead>
            <tbody>
              {flatRows.map((r, i) => (
                <tr key={i} className="border-t border-fd-border">
                  <td className="py-1">{r.name}</td>
                  <td
                    className={cn(
                      "py-1",
                      r.touched &&
                        step !== "before" &&
                        r.category === "Cycling" &&
                        "bg-amber-500/10",
                      r.touched &&
                        step === "missed" &&
                        r.category === "Bikes" &&
                        "font-semibold text-red-600 dark:text-red-400",
                    )}
                  >
                    {r.category}
                  </td>
                  <td className="py-1 text-right font-mono">{r.qty}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-xs text-fd-muted-foreground">
            The category is repeated on every sale: {flatEdits} cells to change
            for one rename.
          </p>
        </div>

        <div className="rounded-lg border border-fd-border bg-fd-background p-3">
          <p className="mb-2 text-xs font-semibold text-fd-muted-foreground">
            <Badge n="2" cls="bg-sky-500/15 text-sky-600 dark:text-sky-400" />
            DimProduct + FactSales
          </p>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-fd-muted-foreground">
                <th className="pb-1 font-medium">ProductKey</th>
                <th className="pb-1 font-medium">Product</th>
                <th className="pb-1 font-medium">Category</th>
              </tr>
            </thead>
            <tbody>
              {PRODUCTS.map((p) => (
                <tr key={p.key} className="border-t border-fd-border">
                  <td className="py-1 font-mono">{p.key}</td>
                  <td className="py-1">{p.name}</td>
                  <td
                    className={cn(
                      "py-1",
                      p.category === "Bikes" &&
                        step !== "before" &&
                        "bg-sky-500/10",
                    )}
                  >
                    {starCategory(p.category)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 font-mono text-xs text-fd-muted-foreground">
            FactSales: {SALES.map((s) => s.product).join(", ")} (keys only)
          </p>
          <p className="mt-2 text-xs text-fd-muted-foreground">
            Each product&apos;s category is stored once: 2 cells to change, and
            the 5 sales pick it up through the relationship.
          </p>
        </div>
      </div>

      <div className="mt-3 rounded-lg border border-fd-border bg-fd-background p-3 text-sm">
        <Badge
          n="3"
          cls="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
        />
        Qty by category from the flat table:{" "}
        {[...totals.entries()].map(([c, q], i) => (
          <span key={c}>
            {i > 0 && ", "}
            <b
              className={cn(
                step === "missed" &&
                  c === "Bikes" &&
                  "text-red-600 dark:text-red-400",
              )}
            >
              {c}
            </b>{" "}
            <span className="font-mono">{q}</span>
          </span>
        ))}
        .{" "}
        {step === "missed"
          ? "One missed row leaves a stray Bikes group, and the two numbers disagree with the star model."
          : step === "done"
            ? "Matches the star model, this time."
            : ""}
      </div>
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
