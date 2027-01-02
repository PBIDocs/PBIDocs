"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

type Mode = "svg" | "html";

const fmtMoney = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

function buildSvg(pct: number) {
  const bar = Math.round(Math.min(pct, 1) * 100);
  const color = pct >= 1 ? "rgb(22,163,74)" : "rgb(245,158,11)";
  return (
    "<svg xmlns='http://www.w3.org/2000/svg' width='100' height='16'>" +
    "<rect width='100' height='16' rx='3' fill='rgb(229,231,235)'/>" +
    `<rect width='${bar}' height='16' rx='3' fill='${color}'/>` +
    "</svg>"
  );
}

function buildHtml(sales: number, pct: number) {
  const color = pct >= 1 ? "#16a34a" : "#dc2626";
  return (
    "<div style='font-family:Segoe UI, sans-serif; padding:12px; border:1px solid #ddd; border-radius:8px; background:#fff'>" +
    "<div style='font-size:12px; color:#666'>Sales vs target</div>" +
    `<div style='font-size:28px; font-weight:600; color:#111'>${fmtMoney(sales)}</div>` +
    `<div style='color:${color}'>${Math.round(pct * 100)}% of target</div>` +
    "</div>"
  );
}

export function HtmlSvgMeasurePlayground() {
  const [mode, setMode] = useState<Mode>("svg");
  const [sales, setSales] = useState(84000);
  const target = 100000;
  const pct = sales / target;

  const svg = buildSvg(pct);
  const html = buildHtml(sales, pct);
  const output = mode === "svg" ? "data:image/svg+xml;utf8," + svg : html;

  return (
    <div
      id="try-it-live"
      className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4 sm:p-5"
    >
      <p className="mb-3 text-sm font-semibold">
        What the measure returns, and what the visual draws
      </p>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {(
          [
            ["svg", "SVG progress bar (table, matrix)"],
            ["html", "HTML card (HTML Content visual)"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setMode(k)}
            aria-pressed={mode === k}
            className={cn(
              "rounded-full border px-3 py-1 text-sm transition-colors",
              mode === k
                ? "border-fd-primary bg-fd-primary text-fd-primary-foreground"
                : "border-fd-border bg-fd-background hover:bg-fd-accent",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <label className="mb-4 flex flex-wrap items-center gap-3 text-sm">
        <span className="font-medium">[Total Sales]</span>
        <input
          type="range"
          min={20000}
          max={130000}
          step={1000}
          value={sales}
          onChange={(e) => setSales(Number(e.target.value))}
          aria-label="Total Sales"
          className="w-48 accent-fd-primary"
        />
        <span className="font-mono">{fmtMoney(sales)}</span>
        <span className="text-fd-muted-foreground">
          against a target of{" "}
          <span className="font-mono">{fmtMoney(target)}</span>
        </span>
      </label>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-fd-border bg-fd-background p-3">
          <p className="mb-2 text-xs font-semibold text-fd-muted-foreground">
            <Badge n="1" cls="bg-sky-500/15 text-sky-600 dark:text-sky-400" />
            The measure&apos;s result: one text value
          </p>
          <pre className="max-h-52 overflow-auto whitespace-pre-wrap break-all rounded-md bg-fd-muted/60 p-2 font-mono text-[11px] leading-relaxed">
            {output}
          </pre>
        </div>

        <div className="rounded-lg border border-fd-border bg-fd-background p-3">
          <p className="mb-2 text-xs font-semibold text-fd-muted-foreground">
            <Badge
              n="2"
              cls="bg-violet-500/15 text-violet-600 dark:text-violet-400"
            />
            {mode === "svg"
              ? "A table visual with Data category = Image URL"
              : "The HTML Content visual"}
          </p>
          {mode === "svg" ? (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-fd-muted-foreground">
                  <th className="pb-1 font-medium">Region</th>
                  <th className="pb-1 text-right font-medium">Sales</th>
                  <th className="pb-1 pl-3 font-medium">Progress</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-fd-border">
                  <td className="py-1.5">North</td>
                  <td className="py-1.5 text-right font-mono">
                    {fmtMoney(sales)}
                  </td>
                  <td className="py-1.5 pl-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={"data:image/svg+xml;utf8," + encodeURIComponent(svg)}
                      alt={`${Math.round(pct * 100)}% of target`}
                      width={100}
                      height={16}
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          ) : (
            <div
              className="max-w-xs"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          )}
          <p className="mt-3 text-xs text-fd-muted-foreground">
            {mode === "svg"
              ? "Without the Image URL category, the table would show the long text on the left instead of the bar."
              : "A native card would show the raw text. Only a visual that renders HTML turns it into this."}
          </p>
        </div>
      </div>

      <p className="mt-3 text-xs text-fd-muted-foreground">
        <Badge
          n="3"
          cls="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
        />
        Move the slider past the target: the color switches, because the measure
        builds a different string.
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
