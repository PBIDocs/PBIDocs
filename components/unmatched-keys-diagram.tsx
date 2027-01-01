"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

type Mode = "import" | "hidden" | "assume" | "unknown";

const MODES: { key: Mode; label: string }[] = [
  { key: "import", label: "Import, regular relationship" },
  { key: "hidden", label: "…and hide (Blank) in the visual" },
  { key: "assume", label: "DirectQuery, Assume referential integrity" },
  { key: "unknown", label: "Fixed with an Unknown member" },
];

type Fact = { key: string; amount: number };
const FACTS: Fact[] = [
  { key: "1", amount: 100 },
  { key: "2", amount: 250 },
  { key: "9", amount: 80 },
  { key: "", amount: 60 },
];
const STORES: Record<string, string> = { "1": "Seattle", "2": "Portland" };

function target(f: Fact, mode: Mode): string | null {
  if (STORES[f.key]) return STORES[f.key];
  if (mode === "assume") return null; // inner join: the row is gone
  if (mode === "unknown") return "Unknown";
  return "(Blank)";
}

export function UnmatchedKeysDiagram() {
  const [mode, setMode] = useState<Mode>("import");

  const groups = new Map<string, number>();
  for (const f of FACTS) {
    const t = target(f, mode);
    if (t) groups.set(t, (groups.get(t) ?? 0) + f.amount);
  }
  const rows = [...groups.entries()];
  const visible =
    mode === "hidden" ? rows.filter(([n]) => n !== "(Blank)") : rows;
  const total = rows.reduce((s, [, v]) => s + v, 0);
  const visibleSum = visible.reduce((s, [, v]) => s + v, 0);
  const mismatch = visibleSum !== total;

  const note: Record<Mode, string> = {
    import:
      "Power BI adds a hidden blank row to Store. Key 9 and the empty key both attach to it, so the visual shows (Blank) and every row still counts in the total.",
    hidden:
      "Filtering (Blank) out of the visual hides the row, but the total still includes its 140. The stores now add up to 350 against a total of 490.",
    assume:
      "With Assume referential integrity, Power BI uses an inner join. The two unmatched rows vanish from the stores and from the total. Nothing on the page tells you.",
    unknown:
      "Store gets a real Unknown row (key -1), and Power Query points every unmatched or empty key at it. Stores add up to the total, and Unknown is clickable.",
  };

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="mb-3 text-sm font-semibold">
        Where do the unmatched rows go?
      </p>
      <div
        className="mb-4 flex flex-wrap gap-2"
        role="group"
        aria-label="Model setup"
      >
        {MODES.map((m) => (
          <button
            key={m.key}
            type="button"
            onClick={() => setMode(m.key)}
            aria-pressed={mode === m.key}
            className={cn(
              "rounded-full border px-3 py-1 text-sm transition-colors",
              mode === m.key
                ? "border-fd-primary bg-fd-primary text-fd-primary-foreground"
                : "border-fd-border bg-fd-background hover:bg-fd-accent",
            )}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-fd-border bg-fd-background p-3">
          <p className="mb-2 text-xs font-semibold text-fd-muted-foreground">
            <Badge n="1" cls="bg-sky-500/15 text-sky-600 dark:text-sky-400" />
            Sales rows and where each one lands
          </p>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-fd-muted-foreground">
                <th className="pb-1 font-medium">StoreKey</th>
                <th className="pb-1 text-right font-medium">Amount</th>
                <th className="pb-1 pl-4 font-medium">Goes to</th>
              </tr>
            </thead>
            <tbody>
              {FACTS.map((f, i) => {
                const t = target(f, mode);
                const bad = !STORES[f.key];
                return (
                  <tr key={i} className="border-t border-fd-border">
                    <td className="py-1 font-mono">
                      {f.key === "" ? (
                        <span className="text-fd-muted-foreground">
                          (empty)
                        </span>
                      ) : (
                        f.key
                      )}
                    </td>
                    <td className="py-1 text-right font-mono">{f.amount}</td>
                    <td
                      className={cn(
                        "py-1 pl-4",
                        !bad && "text-fd-muted-foreground",
                        bad &&
                          t === null &&
                          "text-red-600 line-through dark:text-red-400",
                        bad &&
                          t === "(Blank)" &&
                          "font-medium text-amber-600 dark:text-amber-400",
                        bad &&
                          t === "Unknown" &&
                          "font-medium text-emerald-600 dark:text-emerald-400",
                      )}
                    >
                      {t ?? "dropped"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="rounded-lg border border-fd-border bg-fd-background p-3">
          <p className="mb-2 text-xs font-semibold text-fd-muted-foreground">
            <Badge
              n="2"
              cls="bg-violet-500/15 text-violet-600 dark:text-violet-400"
            />
            Table visual: StoreName, Sales
          </p>
          <table className="w-full text-sm">
            <tbody>
              {visible.map(([name, v]) => (
                <tr
                  key={name}
                  className="border-t border-fd-border first:border-t-0"
                >
                  <td
                    className={cn(
                      "py-1",
                      name === "(Blank)" &&
                        "text-amber-600 dark:text-amber-400",
                      name === "Unknown" &&
                        "text-emerald-600 dark:text-emerald-400",
                    )}
                  >
                    {name}
                  </td>
                  <td className="py-1 text-right font-mono">{v}</td>
                </tr>
              ))}
              <tr className="border-t-2 border-fd-border font-semibold">
                <td className="py-1">Total</td>
                <td
                  className={cn(
                    "py-1 text-right font-mono",
                    mismatch && "text-red-600 dark:text-red-400",
                  )}
                >
                  {total}
                </td>
              </tr>
            </tbody>
          </table>
          <p className="mt-2 text-xs text-fd-muted-foreground">
            <Badge
              n="3"
              cls="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
            />
            {mismatch
              ? `Visible rows add up to ${visibleSum}, not ${total}.`
              : total < 490
                ? `Rows match the total, but the total is ${total}: 140 of real sales is missing.`
                : "Rows add up to the total of 490."}
          </p>
        </div>
      </div>

      <p className="mt-3 text-sm" aria-live="polite">
        {note[mode]}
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
