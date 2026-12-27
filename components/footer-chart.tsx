// A faint column chart with a trend line rising from the bottom of the site footer. Static SVG,
// rendered on the server; the data is a fixed, made-up upward trend, so it is decoration only.

const BARS = 40;
const W = 1000;
const H = 220;
const GAP = 6;
const barW = W / BARS - GAP;

// An upward trend with some regular wobble, so it reads as a real series rather than a ramp.
const values = Array.from({ length: BARS }, (_, i) => 40 + i * 3.4 + ((i * 37) % 23) * 1.6 - ((i * 13) % 7) * 2.2);
// Trend line: a centred 5-point moving average, a few px above the bars.
const trend = values.map((_, i) => {
  const win = values.slice(Math.max(0, i - 2), i + 3);
  return win.reduce((a, b) => a + b, 0) / win.length + 18;
});

export function FooterChart() {
  const x = (i: number) => i * (W / BARS) + GAP / 2;
  const points = trend.map((v, i) => `${(x(i) + barW / 2).toFixed(1)},${(H - v).toFixed(1)}`).join(' ');
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[170px] w-full text-fd-primary opacity-[0.12] [mask-image:linear-gradient(to_top,#000_15%,transparent_95%)] dark:opacity-[0.16]"
    >
      {values.map((v, i) => (
        <rect key={i} x={x(i)} y={H - v} width={barW} height={v} rx={2} fill="currentColor" fillOpacity={0.55} />
      ))}
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
