// One spec drives both the DAX measure and the live preview of the SVG Measure Generator.
// Colors are written as rgb(...) so the measure never contains "#": in a URL, "#" starts a fragment,
// which can cut a data:image/svg+xml URL short.

export type SvgKind = "progress" | "bullet" | "pill" | "sparkline";

export interface SvgOptions {
  kind: SvgKind;
  name: string;
  actual: string; // measure reference, e.g. [Total Sales]
  target: string; // measure reference, e.g. [Sales Target]
  axis: string; // column for the sparkline's x axis, e.g. 'Date'[Month Number]
  width: number;
  height: number;
  good: string; // hex from <input type=color>
  warn: string;
  bad: string;
  track: string;
  warnAt: number; // ratio thresholds, e.g. 0.8
  goodAt: number; // e.g. 1
  labels: [string, string, string]; // pill text: bad, warn, good
  endDot: boolean;
}

export const DEFAULT_SVG_OPTIONS: SvgOptions = {
  kind: "progress",
  name: "Progress Bar SVG",
  actual: "[Total Sales]",
  target: "[Sales Target]",
  axis: "'Date'[Month Number]",
  width: 100,
  height: 16,
  good: "#16a34a",
  warn: "#f59e0b",
  bad: "#dc2626",
  track: "#e5e7eb",
  warnAt: 0.8,
  goodAt: 1,
  labels: ["Behind", "At risk", "On track"],
  endDot: true,
};

export function hexToRgb(hex: string): string {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.replace(/./g, "$&$&") : h, 16);
  return `rgb(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255})`;
}

// Whole numbers only: DAX turns decimals into text using the model's locale, and "84,5" would break the SVG.
const round1 = (v: number) => Math.round(v);
const clamp = (v: number, lo: number, hi: number) =>
  Math.min(Math.max(v, lo), hi);
const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/'/g, "&apos;")
    .replace(/"/g, "&quot;");
const daxText = (s: string) => s.replace(/"/g, '""');

function colorFor(o: SvgOptions, ratio: number) {
  return ratio >= o.goodAt ? o.good : ratio >= o.warnAt ? o.warn : o.bad;
}

function colorDax(o: SvgOptions) {
  return `VAR Color =
    SWITCH (
        TRUE (),
        Ratio >= ${o.goodAt}, "${hexToRgb(o.good)}",
        Ratio >= ${o.warnAt}, "${hexToRgb(o.warn)}",
        "${hexToRgb(o.bad)}"
    )`;
}

const open = (w: number, h: number) =>
  `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>`;

// ---------- preview (the same SVG the measure returns, for one row) ----------

export function previewSvg(
  o: SvgOptions,
  row: { actual: number; target: number; series: number[] },
): string {
  const W = o.width;
  const H = o.height;
  const ratio = row.target === 0 ? 0 : row.actual / row.target;
  const c = hexToRgb(colorFor(o, ratio));
  const track = hexToRgb(o.track);

  if (o.kind === "progress") {
    const fill = round1(clamp(ratio, 0, 1) * W);
    return `${open(W, H)}<rect width='${W}' height='${H}' rx='3' fill='${track}'/><rect width='${fill}' height='${H}' rx='3' fill='${c}'/></svg>`;
  }
  if (o.kind === "bullet") {
    const scale = Math.max(ratio, 1) * 1.1;
    const bar = round1((clamp(ratio, 0, scale) / scale) * W);
    const tick = round1((1 / scale) * W);
    const barH = round1(H * 0.5);
    const barY = round1(H * 0.25);
    return `${open(W, H)}<rect width='${W}' height='${H}' fill='${track}'/><rect y='${barY}' width='${bar}' height='${barH}' fill='${c}'/><rect x='${tick - 1}' width='2' height='${H}' fill='rgb(17,24,39)'/></svg>`;
  }
  if (o.kind === "pill") {
    const label =
      ratio >= o.goodAt
        ? o.labels[2]
        : ratio >= o.warnAt
          ? o.labels[1]
          : o.labels[0];
    const fs = round1(H * 0.6);
    return `${open(W, H)}<rect width='${W}' height='${H}' rx='${round1(H / 2)}' fill='${c}'/><text x='${round1(W / 2)}' y='${round1(H * 0.7)}' font-family='Segoe UI, sans-serif' font-size='${fs}' fill='rgb(255,255,255)' text-anchor='middle'>${esc(label)}</text></svg>`;
  }
  // sparkline
  const s = row.series;
  const minV = Math.min(...s);
  const maxV = Math.max(...s);
  const pad = o.endDot ? 2 : 1;
  const pts = s.map((v, i) => {
    const x = round1(
      pad + (s.length === 1 ? 0 : i / (s.length - 1)) * (W - 2 * pad),
    );
    const y = round1(
      H -
        pad -
        (maxV === minV ? 0 : (v - minV) / (maxV - minV)) * (H - 2 * pad),
    );
    return [x, y] as const;
  });
  const line = pts.map(([x, y]) => `${x},${y}`).join(" ");
  const last = pts[pts.length - 1];
  const stroke = hexToRgb(o.good);
  const dot = o.endDot
    ? `<circle cx='${last[0]}' cy='${last[1]}' r='2' fill='${stroke}'/>`
    : "";
  return `${open(W, H)}<polyline points='${line}' fill='none' stroke='${stroke}' stroke-width='1.5'/>${dot}</svg>`;
}

// ---------- the DAX measure ----------

export function svgMeasureDax(o: SvgOptions): string {
  const W = o.width;
  const H = o.height;
  const track = hexToRgb(o.track);
  const head = `${o.name} =\n`;
  const ratioVars = `VAR Actual = ${o.actual}
VAR Target = ${o.target}
VAR Ratio = DIVIDE ( Actual, Target, 0 )`;
  const ret = (parts: string[]) =>
    `VAR Svg =\n    "${open(W, H)}"\n${parts.map((p) => `        & ${p}`).join("\n")}\n        & "</svg>"\nRETURN\n    "data:image/svg+xml;utf8," & Svg`;

  if (o.kind === "progress") {
    return (
      head +
      `${ratioVars}
VAR Fill = ROUND ( MAX ( MIN ( Ratio, 0 ), 0 ) * ${W}, 0 )
${colorDax(o)}
` +
      ret([
        `"<rect width='${W}' height='${H}' rx='3' fill='${track}'/>"`,
        `"<rect width='" & Fill & "' height='${H}' rx='3' fill='" & Color & "'/>"`,
      ])
    );
  }
  if (o.kind === "bullet") {
    return (
      head +
      `${ratioVars}
VAR Scale = MAX ( Ratio, 0 ) * 1.1
VAR Bar = ROUND ( MAX ( Ratio, 0 ) / Scale * ${W}, 0 )
VAR Tick = ROUND ( 1 / Scale * ${W}, 0 )
${colorDax(o)}
` +
      ret([
        `"<rect width='${W}' height='${H}' fill='${track}'/>"`,
        `"<rect y='${round1(H * 0.25)}' width='" & Bar & "' height='${round1(H * 0.5)}' fill='" & Color & "'/>"`,
        `"<rect x='" & ( Tick - 1 ) & "' width='2' height='${H}' fill='rgb(17,24,39)'/>"`,
      ])
    );
  }
  if (o.kind === "pill") {
    const [b, w, g] = o.labels.map((l) => daxText(esc(l)));
    return (
      head +
      `${ratioVars}
${colorDax(o)}
VAR Label =
    SWITCH (
        TRUE (),
        Ratio >= ${o.goodAt}, "${g}",
        Ratio >= ${o.warnAt}, "${w}",
        "${b}"
    )
` +
      ret([
        `"<rect width='${W}' height='${H}' rx='${round1(H / 2)}' fill='" & Color & "'/>"`,
        `"<text x='${round1(W / 2)}' y='${round1(H * 0.7)}' font-family='Segoe UI, sans-serif' font-size='${round1(H * 0.6)}' fill='rgb(255,255,255)' text-anchor='middle'>"`,
        `Label`,
        `"</text>"`,
      ])
    );
  }
  // sparkline
  const pad = o.endDot ? 2 : 1;
  const stroke = hexToRgb(o.good);
  const dotParts = o.endDot
    ? [
        `"<circle cx='" & LastX & "' cy='" & LastY & "' r='2' fill='${stroke}'/>"`,
      ]
    : [];
  return (
    head +
    `VAR Points =
    ADDCOLUMNS ( ALLSELECTED ( ${o.axis} ), "@Value", ${o.actual} )
VAR MinX = MINX ( Points, ${o.axis} )
VAR MaxX = MAXX ( Points, ${o.axis} )
VAR MinV = MINX ( Points, [@Value] )
VAR MaxV = MAXX ( Points, [@Value] )
VAR Line =
    CONCATENATEX (
        Points,
        ROUND ( ${pad} + DIVIDE ( ${o.axis} - MinX, MaxX - MinX, 0 ) * ${W - 2 * pad}, 0 ) & ","
            & ROUND ( ${H - pad} - DIVIDE ( [@Value] - MinV, MaxV - MinV, 0 ) * ${H - 2 * pad}, 0 ),
        " ",
        ${o.axis}, ASC
    )
` +
    (o.endDot
      ? `VAR LastV = MAXX ( FILTER ( Points, ${o.axis} = MaxX ), [@Value] )
VAR LastX = ${W - pad}
VAR LastY = ROUND ( ${H - pad} - DIVIDE ( LastV - MinV, MaxV - MinV, 0 ) * ${H - 2 * pad}, 0 )
`
      : "") +
    ret([
      `"<polyline points='" & Line & "' fill='none' stroke='${stroke}' stroke-width='1.5'/>"`,
      ...dotParts,
    ])
  );
}

export const SAMPLE_ROWS: {
  name: string;
  actual: number;
  target: number;
  series: number[];
}[] = [
  {
    name: "North",
    actual: 112000,
    target: 100000,
    series: [62, 70, 68, 81, 88, 97],
  },
  {
    name: "South",
    actual: 91000,
    target: 100000,
    series: [80, 77, 84, 79, 86, 91],
  },
  {
    name: "East",
    actual: 74000,
    target: 100000,
    series: [90, 85, 83, 78, 76, 74],
  },
  {
    name: "West",
    actual: 52000,
    target: 100000,
    series: [40, 46, 43, 50, 47, 52],
  },
];
