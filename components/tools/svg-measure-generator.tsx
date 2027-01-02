"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/cn";
import { highlightCode } from "@/lib/highlight-code";
import {
  DEFAULT_SVG_OPTIONS,
  SAMPLE_ROWS,
  previewSvg,
  svgMeasureDax,
  type SvgKind,
  type SvgOptions,
} from "@/lib/svg-measure";

const KINDS: { value: SvgKind; label: string; name: string; height: number }[] =
  [
    {
      value: "progress",
      label: "Progress bar",
      name: "Progress Bar SVG",
      height: 16,
    },
    {
      value: "bullet",
      label: "Bullet chart",
      name: "Bullet Chart SVG",
      height: 16,
    },
    {
      value: "pill",
      label: "Status pill",
      name: "Status Pill SVG",
      height: 18,
    },
    {
      value: "sparkline",
      label: "Sparkline",
      name: "Sparkline SVG",
      height: 24,
    },
  ];

const inputClass =
  "w-full rounded-lg border border-fd-border bg-fd-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-fd-ring";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium">
      {label}
      {children}
    </label>
  );
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-8 w-10 cursor-pointer rounded border border-fd-border bg-transparent"
      />
      {label}
    </label>
  );
}

function fmt(n: number) {
  return n.toLocaleString("en-US");
}

export function SvgMeasureGenerator() {
  const [o, setO] = useState<SvgOptions>(DEFAULT_SVG_OPTIONS);
  const [copied, setCopied] = useState(false);

  function update<K extends keyof SvgOptions>(key: K, value: SvgOptions[K]) {
    setO((prev) => ({ ...prev, [key]: value }));
  }

  function setKind(kind: SvgKind) {
    const k = KINDS.find((x) => x.value === kind)!;
    setO((prev) => ({
      ...prev,
      kind,
      name: k.name,
      height: k.height,
      width: kind === "pill" ? 80 : 100,
    }));
  }

  const dax = useMemo(() => svgMeasureDax(o), [o]);
  const spark = o.kind === "sparkline";

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-5 rounded-xl border border-fd-border p-5">
        <div className="inline-flex w-fit flex-wrap rounded-full border border-fd-border p-1 text-sm">
          {KINDS.map((k) => (
            <button
              key={k.value}
              type="button"
              onClick={() => setKind(k.value)}
              aria-pressed={o.kind === k.value}
              className={cn(
                "rounded-full px-3 py-1 font-medium transition-colors",
                o.kind === k.value
                  ? "bg-fd-primary text-fd-primary-foreground"
                  : "text-fd-muted-foreground hover:text-fd-foreground",
              )}
            >
              {k.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Measure name">
            <input
              className={inputClass}
              value={o.name}
              onChange={(e) => update("name", e.target.value)}
            />
          </Field>
          <Field label={spark ? "Value measure" : "Actual measure"}>
            <input
              className={cn(inputClass, "font-mono")}
              value={o.actual}
              onChange={(e) => update("actual", e.target.value)}
            />
          </Field>
          {spark ? (
            <Field label="X-axis column (sorted, numeric)">
              <input
                className={cn(inputClass, "font-mono")}
                value={o.axis}
                onChange={(e) => update("axis", e.target.value)}
              />
            </Field>
          ) : (
            <Field label="Target measure">
              <input
                className={cn(inputClass, "font-mono")}
                value={o.target}
                onChange={(e) => update("target", e.target.value)}
              />
            </Field>
          )}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Width">
              <input
                type="number"
                min={30}
                max={400}
                className={inputClass}
                value={o.width}
                onChange={(e) =>
                  update(
                    "width",
                    Math.max(30, Math.min(400, Number(e.target.value) || 30)),
                  )
                }
              />
            </Field>
            <Field label="Height">
              <input
                type="number"
                min={8}
                max={80}
                className={inputClass}
                value={o.height}
                onChange={(e) =>
                  update(
                    "height",
                    Math.max(8, Math.min(80, Number(e.target.value) || 8)),
                  )
                }
              />
            </Field>
          </div>
        </div>

        {!spark && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Amber from (actual ÷ target)">
              <input
                type="number"
                step={0.05}
                className={inputClass}
                value={o.warnAt}
                onChange={(e) => update("warnAt", Number(e.target.value))}
              />
            </Field>
            <Field label="Green from (actual ÷ target)">
              <input
                type="number"
                step={0.05}
                className={inputClass}
                value={o.goodAt}
                onChange={(e) => update("goodAt", Number(e.target.value))}
              />
            </Field>
          </div>
        )}

        {o.kind === "pill" && (
          <div className="grid grid-cols-3 gap-3">
            {(["Red label", "Amber label", "Green label"] as const).map(
              (l, i) => (
                <Field key={l} label={l}>
                  <input
                    className={inputClass}
                    value={o.labels[i]}
                    onChange={(e) => {
                      const next = [...o.labels] as [string, string, string];
                      next[i] = e.target.value;
                      update("labels", next);
                    }}
                  />
                </Field>
              ),
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-5">
          {spark ? (
            <>
              <ColorField
                label="Line"
                value={o.good}
                onChange={(v) => update("good", v)}
              />
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={o.endDot}
                  onChange={(e) => update("endDot", e.target.checked)}
                />
                Dot on the last point
              </label>
            </>
          ) : (
            <>
              <ColorField
                label="Green"
                value={o.good}
                onChange={(v) => update("good", v)}
              />
              <ColorField
                label="Amber"
                value={o.warn}
                onChange={(v) => update("warn", v)}
              />
              <ColorField
                label="Red"
                value={o.bad}
                onChange={(v) => update("bad", v)}
              />
              {o.kind !== "pill" && (
                <ColorField
                  label="Track"
                  value={o.track}
                  onChange={(v) => update("track", v)}
                />
              )}
            </>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-sm font-semibold">
          Preview: a table visual with the measure set to Image URL
        </p>
        <div className="overflow-x-auto rounded-xl border border-fd-border">
          <table className="w-full text-sm">
            <thead className="bg-fd-secondary/50 text-left text-xs text-fd-muted-foreground">
              <tr>
                <th className="px-3 py-2 font-medium">Region</th>
                {!spark && (
                  <th className="px-3 py-2 text-right font-medium">Actual</th>
                )}
                {!spark && (
                  <th className="px-3 py-2 text-right font-medium">Target</th>
                )}
                <th className="px-3 py-2 font-medium">{o.name}</th>
              </tr>
            </thead>
            <tbody>
              {SAMPLE_ROWS.map((r) => {
                const svg = previewSvg(o, r);
                return (
                  <tr key={r.name} className="border-t border-fd-border">
                    <td className="px-3 py-2">{r.name}</td>
                    {!spark && (
                      <td className="px-3 py-2 text-right font-mono">
                        {fmt(r.actual)}
                      </td>
                    )}
                    {!spark && (
                      <td className="px-3 py-2 text-right font-mono">
                        {fmt(r.target)}
                      </td>
                    )}
                    <td className="px-3 py-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={
                          "data:image/svg+xml;utf8," + encodeURIComponent(svg)
                        }
                        alt={`${o.name} for ${r.name}`}
                        width={o.width}
                        height={o.height}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-fd-muted-foreground">
          {spark
            ? "Sample data: six months per region. Each row draws its own line from its own lowest to highest month."
            : "Sample data: four regions against a 100,000 target."}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <p className="text-sm font-semibold">The measure</p>
            <p className="text-sm text-fd-muted-foreground">
              Paste it as a new measure, set its <strong>Data category</strong>{" "}
              to <strong>Image URL</strong>, and add it to a table or matrix.
              Match <strong>Visual &gt; Image size</strong> to {o.width} ×{" "}
              {o.height}.
            </p>
          </div>
          <button
            type="button"
            onClick={async () => {
              await navigator.clipboard.writeText(dax);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
            className="flex shrink-0 items-center gap-1.5 rounded-md border border-fd-border px-2.5 py-1 text-xs text-fd-muted-foreground transition-colors hover:bg-fd-accent"
          >
            {copied ? (
              <Check className="size-3.5" />
            ) : (
              <Copy className="size-3.5" />
            )}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
        <pre className="overflow-x-auto rounded-lg bg-fd-secondary px-4 py-3 text-sm">
          <code>{highlightCode(dax)}</code>
        </pre>
      </div>
    </div>
  );
}
