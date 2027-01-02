"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

type Style = "gradient" | "rules" | "field" | "bars";

const ROWS: { product: string; margin: number }[] = [
  { product: "Helmets", margin: 0.32 },
  { product: "Gloves", margin: 0.24 },
  { product: "Tires", margin: 0.18 },
  { product: "Pumps", margin: 0.11 },
  { product: "Locks", margin: 0.05 },
  { product: "Racks", margin: -0.04 },
];

const MIN = Math.min(...ROWS.map((r) => r.margin));
const MAX = Math.max(...ROWS.map((r) => r.margin));

const RED: [number, number, number] = [220, 38, 38];
const AMBER: [number, number, number] = [245, 158, 11];
const GREEN: [number, number, number] = [22, 163, 74];

function mix(
  a: [number, number, number],
  b: [number, number, number],
  t: number,
) {
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * t));
  return `rgb(${c[0]} ${c[1]} ${c[2]} / 0.55)`;
}

const pct = (v: number) => `${(v * 100).toFixed(0)}%`;

export function ConditionalFormattingExplorer() {
  const [style, setStyle] = useState<Style>("rules");
  const [middle, setMiddle] = useState(false);
  const [percentMode, setPercentMode] = useState(false);

  // Rules as typed: 0.10 and 0.20 in Number mode, or 10 and 20 in Percent mode (percent of the min-max range).
  const lo = percentMode ? MIN + 0.1 * (MAX - MIN) : 0.1;
  const hi = percentMode ? MIN + 0.2 * (MAX - MIN) : 0.2;

  function ruleColor(v: number) {
    if (v < lo) return "rgb(220 38 38 / 0.55)";
    if (v < hi) return "rgb(245 158 11 / 0.55)";
    return "rgb(22 163 74 / 0.55)";
  }

  function background(v: number): string | undefined {
    if (style === "gradient") {
      const t = (v - MIN) / (MAX - MIN);
      if (!middle) return mix(RED, GREEN, t);
      const center = 0.1;
      return v <= center
        ? mix(RED, AMBER, (v - MIN) / (center - MIN))
        : mix(AMBER, GREEN, (v - center) / (MAX - center));
    }
    if (style === "rules") return ruleColor(v);
    if (style === "field")
      return v < 0.1
        ? "rgb(220 38 38 / 0.55)"
        : v < 0.2
          ? "rgb(245 158 11 / 0.55)"
          : "rgb(22 163 74 / 0.55)";
    return undefined;
  }

  const STYLES: { key: Style; label: string }[] = [
    { key: "gradient", label: "Gradient" },
    { key: "rules", label: "Rules" },
    { key: "field", label: "Field value" },
    { key: "bars", label: "Data bars" },
  ];

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="mb-3 text-sm font-semibold">Format the Margin % column</p>
      <div
        className="mb-3 flex flex-wrap gap-2"
        role="group"
        aria-label="Format style"
      >
        {STYLES.map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => setStyle(s.key)}
            aria-pressed={style === s.key}
            className={cn(
              "rounded-full border px-3 py-1 text-sm transition-colors",
              style === s.key
                ? "border-fd-primary bg-fd-primary text-fd-primary-foreground"
                : "border-fd-border bg-fd-background hover:bg-fd-accent",
            )}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="rounded-lg border border-fd-border bg-fd-background p-3">
          <p className="mb-2 text-xs font-semibold text-fd-muted-foreground">
            <Badge n="1" cls="bg-sky-500/15 text-sky-600 dark:text-sky-400" />
            Settings
          </p>
          {style === "gradient" && (
            <div className="space-y-2 text-sm">
              <p>
                Minimum: lowest value ({pct(MIN)}) → red. Maximum: highest value
                ({pct(MAX)}) → green.
              </p>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={middle}
                  onChange={(e) => setMiddle(e.target.checked)}
                />
                Add a middle color (Center 0.10 → amber)
              </label>
              <p className="text-xs text-fd-muted-foreground">
                Every value gets its own shade between the two ends, so the
                colors are relative to this visual&apos;s data.
              </p>
            </div>
          )}
          {style === "rules" && (
            <div className="space-y-2 text-sm">
              <div className="flex gap-1.5">
                {(["Number", "Percent"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPercentMode(m === "Percent")}
                    aria-pressed={percentMode === (m === "Percent")}
                    className={cn(
                      "rounded border px-2 py-0.5 text-xs",
                      percentMode === (m === "Percent")
                        ? "border-fd-primary bg-fd-primary/15 text-fd-primary"
                        : "border-fd-border",
                    )}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <ul className="space-y-1 font-mono text-xs">
                <li>
                  If value &lt; {percentMode ? "10" : "0.1"} →{" "}
                  <span className="text-red-600 dark:text-red-400">red</span>
                </li>
                <li>
                  If value &gt;= {percentMode ? "10" : "0.1"} and &lt;{" "}
                  {percentMode ? "20" : "0.2"} →{" "}
                  <span className="text-amber-600 dark:text-amber-400">
                    amber
                  </span>
                </li>
                <li>
                  If value &gt;= {percentMode ? "20" : "0.2"} →{" "}
                  <span className="text-emerald-600 dark:text-emerald-400">
                    green
                  </span>
                </li>
              </ul>
              <p
                className={cn(
                  "text-xs",
                  percentMode
                    ? "text-red-600 dark:text-red-400"
                    : "text-fd-muted-foreground",
                )}
              >
                {percentMode
                  ? `Percent means percent of the range from min to max, not a margin of 10%. The boundaries become ${(lo * 100).toFixed(1)}% and ${(hi * 100).toFixed(1)}%, so almost everything turns green.`
                  : "Margin % is a percentage field, so the rules use decimals (0.1, not 10) with Number selected."}
              </p>
            </div>
          )}
          {style === "field" && (
            <div className="space-y-2 text-sm">
              <pre className="overflow-x-auto rounded-md bg-fd-muted/60 p-2 font-mono text-[11px] leading-relaxed">
                {`Margin Color =
VAR M = [Margin %]
RETURN
    SWITCH (
        TRUE (),
        M < 0.1, "#dc2626",
        M < 0.2, "#f59e0b",
        "#16a34a"
    )`}
              </pre>
              <p className="text-xs text-fd-muted-foreground">
                Format style: Field value, based on [Margin Color]. The logic
                lives in the model, so every visual that uses it colors the same
                way.
              </p>
            </div>
          )}
          {style === "bars" && (
            <p className="text-sm">
              Bar length is scaled between a Minimum and a Maximum, which you
              can set to custom values, and you pick the colors, direction and
              axis color. Show bar only is off by default, so the number stays
              visible.
            </p>
          )}
        </div>

        <div className="rounded-lg border border-fd-border bg-fd-background p-3">
          <p className="mb-2 text-xs font-semibold text-fd-muted-foreground">
            <Badge
              n="2"
              cls="bg-violet-500/15 text-violet-600 dark:text-violet-400"
            />
            Table visual
          </p>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-fd-muted-foreground">
                <th className="pb-1 font-medium">Product</th>
                <th className="pb-1 text-right font-medium">Margin %</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.product} className="border-t border-fd-border">
                  <td className="py-1.5">{r.product}</td>
                  <td
                    className="py-1.5 text-right font-mono"
                    style={{ background: background(r.margin) }}
                  >
                    {style === "bars" ? (
                      <div className="flex items-center gap-2">
                        <div className="relative h-3 flex-1">
                          <div
                            className="absolute top-0 h-3 w-px bg-fd-muted-foreground/60"
                            style={{ left: `${(-MIN / (MAX - MIN)) * 100}%` }}
                          />
                          <div
                            className={cn(
                              "absolute top-0 h-3 rounded-sm",
                              r.margin < 0 ? "bg-red-500/70" : "bg-sky-500/70",
                            )}
                            style={{
                              left: `${((Math.min(r.margin, 0) - MIN) / (MAX - MIN)) * 100}%`,
                              width: `${(Math.abs(r.margin) / (MAX - MIN)) * 100}%`,
                            }}
                          />
                        </div>
                        <span className="w-10 text-right">{pct(r.margin)}</span>
                      </div>
                    ) : (
                      pct(r.margin)
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="mt-3 text-xs text-fd-muted-foreground">
        <Badge
          n="3"
          cls="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
        />
        {style === "rules"
          ? "Switch between Number and Percent to see the same two numbers mean very different things."
          : style === "gradient"
            ? "Add a middle color to stop the low end and the high end from blending into one muddy middle."
            : style === "field"
              ? "Same colors as the Number rules, but defined once in a measure instead of in each visual."
              : "Data bars compare sizes at a glance; keep the numbers visible for exact reading."}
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
