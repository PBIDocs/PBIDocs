"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

// A small two-workspace estate. Lineage view shows one workspace (plus one level of
// upstream items from elsewhere) and never downstream items in other workspaces;
// impact analysis lists every downstream item, in any workspace. From Microsoft's
// Fabric lineage and impact analysis documentation. Item names are made up.

type Kind =
  "Lakehouse" | "Dataflow" | "Semantic model" | "Report" | "Dashboard";

interface Item {
  id: string;
  name: string;
  kind: Kind;
  ws: "Sales Data" | "Finance Reporting";
  col: number;
  row: number;
  feeds: string[];
}

const ITEMS: Item[] = [
  {
    id: "lh",
    name: "Sales Lakehouse",
    kind: "Lakehouse",
    ws: "Sales Data",
    col: 0,
    row: 2,
    feeds: ["sm", "df"],
  },
  {
    id: "df",
    name: "Targets Dataflow",
    kind: "Dataflow",
    ws: "Sales Data",
    col: 1,
    row: 2,
    feeds: ["sm"],
  },
  {
    id: "sm",
    name: "Sales Model",
    kind: "Semantic model",
    ws: "Sales Data",
    col: 2,
    row: 2,
    feeds: ["r1", "r2", "fr"],
  },
  {
    id: "r1",
    name: "Sales Overview",
    kind: "Report",
    ws: "Sales Data",
    col: 3,
    row: 1,
    feeds: [],
  },
  {
    id: "r2",
    name: "Regional Detail",
    kind: "Report",
    ws: "Sales Data",
    col: 3,
    row: 2,
    feeds: [],
  },
  {
    id: "fr",
    name: "Monthly Close",
    kind: "Report",
    ws: "Finance Reporting",
    col: 3,
    row: 3,
    feeds: ["fd"],
  },
  {
    id: "fd",
    name: "CFO Dashboard",
    kind: "Dashboard",
    ws: "Finance Reporting",
    col: 4,
    row: 3,
    feeds: [],
  },
];

const byId = Object.fromEntries(ITEMS.map((i) => [i.id, i]));

function downstream(id: string, seen = new Set<string>()): Set<string> {
  for (const c of byId[id].feeds) {
    if (!seen.has(c)) {
      seen.add(c);
      downstream(c, seen);
    }
  }
  return seen;
}

const KIND_STYLE: Record<Kind, string> = {
  Lakehouse: "text-teal-600 dark:text-teal-400",
  Dataflow: "text-orange-600 dark:text-orange-400",
  "Semantic model": "text-amber-600 dark:text-amber-400",
  Report: "text-sky-600 dark:text-sky-400",
  Dashboard: "text-violet-600 dark:text-violet-400",
};

function Badge({ n, className }: { n: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white",
        className,
      )}
    >
      {n}
    </span>
  );
}

export function LineageImpactDiagram() {
  const [changed, setChanged] = useState("lh");
  const [mode, setMode] = useState<"lineage" | "impact">("lineage");
  const hit = downstream(changed);
  const hitItems = ITEMS.filter((i) => hit.has(i.id));
  const visible = (i: Item) => mode === "impact" || i.ws === "Sales Data";
  const hiddenHits = hitItems.filter((i) => !visible(i));
  const workspaces = new Set(hitItems.map((i) => i.ws));

  return (
    <div
      id="lineage-impact-diagram"
      className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5"
    >
      <p className="mb-1 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        What breaks if you change this?
      </p>
      <p className="mb-3 text-xs text-fd-muted-foreground">
        Pick the item you&apos;re about to change, then compare what each view
        shows you.
      </p>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-full border border-fd-border p-1 text-xs">
          {(
            [
              ["lineage", "Lineage view (Sales Data workspace)"],
              ["impact", "Impact analysis"],
            ] as const
          ).map(([m, label]) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
              className={cn(
                "rounded-full px-3 py-1 font-medium transition-colors",
                mode === m
                  ? "bg-fd-primary text-fd-primary-foreground"
                  : "text-fd-muted-foreground hover:text-fd-foreground",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-fd-border bg-fd-background p-3">
        <div className="grid min-w-[560px] grid-cols-5 grid-rows-3 gap-2">
          {ITEMS.map((i) => {
            const isChanged = i.id === changed;
            const isHit = hit.has(i.id);
            const show = visible(i);
            return (
              <button
                key={i.id}
                type="button"
                style={{ gridColumn: i.col + 1, gridRow: i.row }}
                onClick={() => setChanged(i.id)}
                aria-pressed={isChanged}
                className={cn(
                  "rounded-lg border p-2 text-left text-xs transition-all",
                  !show && "border-dashed opacity-25",
                  show &&
                    isChanged &&
                    "border-red-500 bg-red-500/10 ring-2 ring-red-500/40",
                  show &&
                    !isChanged &&
                    isHit &&
                    "border-amber-500 bg-amber-500/10",
                  show && !isChanged && !isHit && "border-fd-border opacity-50",
                )}
              >
                <span
                  className={cn(
                    "block text-[10px] font-semibold uppercase",
                    KIND_STYLE[i.kind],
                  )}
                >
                  {i.kind}
                </span>
                <span className="block font-medium">
                  {show ? i.name : "Not shown"}
                </span>
                <span className="block text-[10px] text-fd-muted-foreground">
                  {show ? i.ws : "In another workspace"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
        <div className="rounded-lg border border-fd-border bg-fd-background p-3">
          <p className="mb-1 flex items-center gap-2 font-semibold">
            <Badge n="1" className="bg-red-500" /> Changing:{" "}
            {byId[changed].name}
          </p>
          <p className="text-fd-muted-foreground">
            {hitItems.length === 0
              ? "Nothing is downstream of this item."
              : `Actually downstream: ${hitItems.length} item${hitItems.length === 1 ? "" : "s"} in ${workspaces.size} workspace${workspaces.size === 1 ? "" : "s"}.`}
          </p>
        </div>
        <div
          className={cn(
            "rounded-lg border p-3",
            mode === "lineage" && hiddenHits.length > 0
              ? "border-amber-500/50 bg-amber-500/10"
              : "border-fd-border bg-fd-background",
          )}
        >
          <p className="mb-1 flex items-center gap-2 font-semibold">
            <Badge n="2" className="bg-amber-500" />{" "}
            {mode === "lineage"
              ? "What lineage view misses"
              : "Notify contacts"}
          </p>
          <p className="text-fd-muted-foreground">
            {mode === "lineage"
              ? hiddenHits.length > 0
                ? `${hiddenHits.map((i) => i.name).join(" and ")} in Finance Reporting. Lineage view doesn't show downstream items in other workspaces. Switch to impact analysis.`
                : "Nothing this time: everything downstream is in this workspace."
              : workspaces.size > 0
                ? `One message goes to the contact list of every affected workspace (${[...workspaces].join(", ")}), even ones you can't open.`
                : "No one to notify: nothing is downstream."}
          </p>
        </div>
      </div>
    </div>
  );
}
