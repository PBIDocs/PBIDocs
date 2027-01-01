"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

// One product, one warehouse, four days. Day 1: 50 received. Day 2: order A for 20 placed.
// Day 3: order A shipped, 10 more sold on order B. Day 4: order A delivered.
const EVENTS: { day: number; type: string; qty: number }[] = [
  { day: 1, type: "Receipt", qty: 50 },
  { day: 2, type: "Sale (order A)", qty: -20 },
  { day: 3, type: "Sale (order B)", qty: -10 },
];

const ORDER_STAGES: {
  day: number;
  col: "OrderDate" | "ShipDate" | "DeliveryDate";
}[] = [
  { day: 2, col: "OrderDate" },
  { day: 3, col: "ShipDate" },
  { day: 4, col: "DeliveryDate" },
];

function stockOn(day: number) {
  return EVENTS.filter((e) => e.day <= day).reduce((s, e) => s + e.qty, 0);
}

export function FactTableTypesDiagram() {
  const [day, setDay] = useState(3);

  const tx = EVENTS.filter((e) => e.day <= day);
  const snaps = Array.from({ length: day }, (_, i) => ({
    day: i + 1,
    stock: stockOn(i + 1),
  }));
  const snapSum = snaps.reduce((s, r) => s + r.stock, 0);

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="mb-1 text-sm font-semibold">
        One product, four days, three kinds of fact table
      </p>
      <p className="mb-3 text-xs text-fd-muted-foreground">
        Day 1: 50 received. Day 2: order A for 20. Day 3: order A ships, order B
        sells 10. Day 4: order A delivered.
      </p>
      <label className="mb-4 flex items-center gap-3 text-sm">
        <span className="font-medium">Day {day}</span>
        <input
          type="range"
          min={1}
          max={4}
          value={day}
          onChange={(e) => setDay(Number(e.target.value))}
          aria-label="Day"
          className="w-48 accent-fd-primary"
        />
      </label>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        <Panel
          n="1"
          tone="bg-sky-500/15 text-sky-600 dark:text-sky-400"
          title="Transaction"
          sub="One row per event. Rows are only added."
        >
          <Table head={["Day", "Event", "Qty"]}>
            {tx.map((e) => (
              <tr
                key={e.type}
                className={cn(
                  "border-t border-fd-border",
                  e.day === day && "bg-sky-500/10",
                )}
              >
                <td className="py-1 font-mono">{e.day}</td>
                <td className="py-1">{e.type}</td>
                <td className="py-1 text-right font-mono">
                  {e.qty > 0 ? `+${e.qty}` : e.qty}
                </td>
              </tr>
            ))}
            {tx.length < day && (
              <tr className="border-t border-fd-border text-fd-muted-foreground">
                <td className="py-1 font-mono">{day}</td>
                <td className="py-1 italic" colSpan={2}>
                  no stock movement, no row
                </td>
              </tr>
            )}
          </Table>
          <Foot>
            SUM(Qty) = <b className="font-mono">{stockOn(day)}</b>: adding
            events gives the stock on hand.
          </Foot>
        </Panel>

        <Panel
          n="2"
          tone="bg-violet-500/15 text-violet-600 dark:text-violet-400"
          title="Periodic snapshot"
          sub="One row per day, whether or not anything happened."
        >
          <Table head={["Day", "", "Stock"]}>
            {snaps.map((r) => (
              <tr
                key={r.day}
                className={cn(
                  "border-t border-fd-border",
                  r.day === day && "bg-violet-500/10",
                )}
              >
                <td className="py-1 font-mono">{r.day}</td>
                <td className="py-1" />
                <td className="py-1 text-right font-mono">{r.stock}</td>
              </tr>
            ))}
          </Table>
          <Foot>
            {day === 1 ? (
              <>
                One day so far, so SUM(Stock) ={" "}
                <b className="font-mono">{snapSum}</b> happens to be right.
              </>
            ) : (
              <>
                SUM(Stock) ={" "}
                <b className="font-mono text-red-600 dark:text-red-400">
                  {snapSum}
                </b>{" "}
                across {day} days is wrong. Take the last day instead:{" "}
                <b className="font-mono">{stockOn(day)}</b>.
              </>
            )}
          </Foot>
        </Panel>

        <Panel
          n="3"
          tone="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
          title="Accumulating snapshot"
          sub="One row per order, updated as it moves through stages."
        >
          {day < 2 ? (
            <p className="py-2 text-sm italic text-fd-muted-foreground">
              No order yet, no row.
            </p>
          ) : (
            <Table head={["Order", "Stage", "Day"]}>
              {ORDER_STAGES.map((s) => (
                <tr key={s.col} className="border-t border-fd-border">
                  <td className="py-1">{s.col === "OrderDate" ? "A" : ""}</td>
                  <td className="py-1 font-mono text-xs">{s.col}</td>
                  <td
                    className={cn(
                      "py-1 text-right font-mono",
                      s.day === day && "bg-emerald-500/15 font-semibold",
                      s.day > day && "text-fd-muted-foreground",
                    )}
                  >
                    {s.day <= day ? s.day : "blank"}
                  </td>
                </tr>
              ))}
            </Table>
          )}
          <Foot>
            {day < 4
              ? "Still the same single row; later stage dates stay blank until they happen."
              : "Complete. Days from order to delivery: 4 − 2 = 2."}
          </Foot>
        </Panel>
      </div>
    </div>
  );
}

function Panel({
  n,
  tone,
  title,
  sub,
  children,
}: {
  n: string;
  tone: string;
  title: string;
  sub: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col rounded-lg border border-fd-border bg-fd-background p-3">
      <p className="text-xs font-semibold text-fd-muted-foreground">
        <span
          className={cn(
            "mr-1.5 inline-flex size-5 items-center justify-center rounded-full text-[11px] font-bold",
            tone,
          )}
        >
          {n}
        </span>
        {title}
      </p>
      <p className="mt-0.5 mb-2 text-xs text-fd-muted-foreground">{sub}</p>
      {children}
    </div>
  );
}

function Table({
  head,
  children,
}: {
  head: string[];
  children: React.ReactNode;
}) {
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-left text-xs text-fd-muted-foreground">
          {head.map((h, i) => (
            <th
              key={i}
              className={cn(
                "pb-1 font-medium",
                i === head.length - 1 && "text-right",
              )}
            >
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  );
}

function Foot({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-auto pt-2 text-xs text-fd-muted-foreground">{children}</p>
  );
}
