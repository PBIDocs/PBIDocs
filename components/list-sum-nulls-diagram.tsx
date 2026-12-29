"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

const QUARTERS = ["Q1", "Q2", "Q3", "Q4"] as const;
const START: Record<string, (number | null)[]> = {
  Bolts: [120, 95, 140, 110],
  Nuts: [80, null, 60, 75],
  Washers: [null, null, null, null],
};

const FORMULAS = [
  { key: "plus", label: "[Q1] + [Q2] + [Q3] + [Q4]" },
  { key: "sum", label: "List.Sum({[Q1], [Q2], [Q3], [Q4]})" },
  { key: "coalesce", label: "List.Sum({...}) ?? 0" },
] as const;

function result(
  values: (number | null)[],
  key: (typeof FORMULAS)[number]["key"],
): number | null {
  if (key === "plus")
    return values.some((v) => v === null)
      ? null
      : values.reduce<number>((a, v) => a + (v ?? 0), 0);
  const nonNull = values.filter((v): v is number => v !== null);
  const sum = nonNull.length ? nonNull.reduce((a, v) => a + v, 0) : null;
  return key === "coalesce" ? (sum ?? 0) : sum;
}

export function ListSumNullsDiagram() {
  const [data, setData] = useState(START);
  const toggle = (product: string, q: number) =>
    setData((d) => {
      const row = [...d[product]];
      row[q] = row[q] === null ? [100, 90, 70, 85][q] : null;
      return { ...d, [product]: row };
    });

  return (
    <div
      id="list-sum-nulls-diagram"
      className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5"
    >
      <p className="mb-1 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        Adding across columns when some cells are null
      </p>
      <p className="mb-3 text-xs text-fd-muted-foreground">
        Click any quarter cell to switch it between a number and{" "}
        <span className="font-mono italic">null</span>.
      </p>

      <div className="overflow-x-auto rounded-lg border border-fd-border bg-fd-background">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr>
              <th className="border-b border-fd-border px-2 py-1.5 text-left font-mono">
                Product
              </th>
              {QUARTERS.map((q) => (
                <th
                  key={q}
                  className="border-b border-fd-border px-2 py-1.5 text-right font-mono"
                >
                  {q}
                </th>
              ))}
              {FORMULAS.map((f, i) => (
                <th
                  key={f.key}
                  className="border-b border-l border-fd-border px-2 py-1.5 text-right font-mono text-[10px] font-semibold"
                  title={f.label}
                >
                  <span className="mr-1 inline-flex size-4 items-center justify-center rounded-full bg-fd-muted text-[10px]">
                    {i + 1}
                  </span>
                  {f.key === "plus"
                    ? "+"
                    : f.key === "sum"
                      ? "List.Sum"
                      : "List.Sum ?? 0"}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Object.entries(data).map(([product, values]) => (
              <tr key={product}>
                <td className="border-b border-fd-border/50 px-2 py-1 font-mono">
                  {product}
                </td>
                {values.map((v, qi) => (
                  <td
                    key={qi}
                    className="border-b border-fd-border/50 p-0.5 text-right"
                  >
                    <button
                      type="button"
                      onClick={() => toggle(product, qi)}
                      className={cn(
                        "w-full rounded px-1.5 py-0.5 text-right font-mono transition-colors hover:bg-fd-primary/10",
                        v === null && "text-fd-muted-foreground/60 italic",
                      )}
                    >
                      {v ?? "null"}
                    </button>
                  </td>
                ))}
                {FORMULAS.map((f) => {
                  const r = result(values, f.key);
                  const lost =
                    f.key === "plus" &&
                    r === null &&
                    values.some((v) => v !== null);
                  return (
                    <td
                      key={f.key}
                      className={cn(
                        "border-b border-l border-fd-border/50 px-2 py-1 text-right font-mono font-semibold",
                        r === null && "text-fd-muted-foreground/60 italic",
                        lost && "bg-red-500/15 text-red-700 dark:text-red-400",
                      )}
                    >
                      {r ?? "null"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 space-y-1.5 text-xs">
        <p>
          <span className="font-semibold text-red-600 dark:text-red-400">
            1. The + operator:
          </span>{" "}
          any null makes the whole result null, so a product with three real
          quarters shows no total at all.
        </p>
        <p>
          <span className="font-semibold">2. List.Sum</span> skips the nulls and
          adds the rest. A row with no numbers at all still gives null.
        </p>
        <p>
          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
            3. ?? 0
          </span>{" "}
          turns that last null into 0, if zero is what an empty row should mean.
        </p>
      </div>
    </div>
  );
}
