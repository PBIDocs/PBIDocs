"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

const ROW: Record<string, string | number> = {
  CustomerID: 1,
  Name: "Bob",
  Q1: 120,
  Q2: 95,
  Q3: 140,
};
const PRESETS = ["Name", "Q2", "Phone", "name"];

function fmt(v: string | number) {
  return typeof v === "string" ? `"${v}"` : String(v);
}

export function RecordFieldPlayground() {
  const [field, setField] = useState("Phone");
  const has = Object.prototype.hasOwnProperty.call(ROW, field);
  const value = has ? fmt(ROW[field]) : null;

  const results = [
    {
      code: `Record.Field(_, "${field}")`,
      out: has ? value! : "Error: field not found",
      tone: has ? "ok" : "bad",
    },
    {
      code: `Record.FieldOrDefault(_, "${field}")`,
      out: has ? value! : "null",
      tone: has ? "ok" : "warn",
    },
    {
      code: `Record.FieldOrDefault(_, "${field}", 0)`,
      out: has ? value! : "0",
      tone: has ? "ok" : "warn",
    },
    {
      code: `Record.HasFields(_, "${field}")`,
      out: has ? "true" : "false",
      tone: "info",
    },
  ] as const;

  return (
    <div
      id="record-field-playground"
      className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5"
    >
      <p className="mb-1 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        Look up a field by name
      </p>
      <p className="mb-3 font-mono text-[11px] text-fd-muted-foreground">
        _ = [
        {Object.entries(ROW)
          .map(([k, v]) => `${k} = ${fmt(v)}`)
          .join(", ")}
        ]
      </p>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <label className="text-xs font-semibold" htmlFor="record-field-name">
          Field name
        </label>
        <input
          id="record-field-name"
          value={field}
          onChange={(e) => setField(e.target.value)}
          className="w-36 rounded border border-fd-border bg-fd-background px-2 py-1 font-mono text-xs"
          spellCheck={false}
        />
        {PRESETS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setField(p)}
            className={cn(
              "rounded-full border px-2.5 py-0.5 font-mono text-[11px]",
              field === p
                ? "border-fd-primary bg-fd-primary/15 text-fd-primary"
                : "border-fd-border bg-fd-background text-fd-muted-foreground hover:text-fd-foreground",
            )}
          >
            {p}
          </button>
        ))}
      </div>

      <div className="space-y-1.5">
        {results.map((r) => (
          <div
            key={r.code}
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-fd-border bg-fd-background px-2.5 py-1.5"
          >
            <span className="font-mono text-xs">{r.code}</span>
            <span
              className={cn(
                "rounded px-2 py-0.5 font-mono text-xs font-semibold",
                r.tone === "ok" &&
                  "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
                r.tone === "bad" &&
                  "bg-red-500/15 text-red-700 dark:text-red-400",
                r.tone === "warn" &&
                  "bg-amber-500/15 text-amber-700 dark:text-amber-400",
                r.tone === "info" &&
                  "bg-sky-500/15 text-sky-700 dark:text-sky-400",
              )}
            >
              {r.out}
            </span>
          </div>
        ))}
      </div>

      <p className="mt-3 text-xs text-fd-muted-foreground">
        {field === "name"
          ? 'Field names are case-sensitive: "name" is not "Name".'
          : has
            ? "The field exists, so every lookup returns its value."
            : "The field is missing. Record.Field raises an error; FieldOrDefault returns null, or the default you pass."}
      </p>
    </div>
  );
}
