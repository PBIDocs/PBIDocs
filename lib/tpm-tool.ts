// TPM Margin Calculator: parses a pasted budget history (one row per item per report),
// applies a growth allowance by maturity, and compares margin with a planned profile.
// Defaults come from lib/tpm.ts, the dataset behind the TPM tutorial.
import { GROWTH_ALLOWANCE, MASS_LIMIT, REPORTS, SUBSYSTEMS, type Maturity, type Status } from './tpm';

export type { Maturity, Status };
export const MATURITIES: Maturity[] = ['Estimated', 'Calculated', 'Measured'];

export const DEFAULT_ROWS_TEXT = [
  'ReportDate, Subsystem, CBE, Maturity',
  ...REPORTS.flatMap((r, i) => SUBSYSTEMS.map((s) => `${r.date}, ${s.name}, ${s.cbe[i]}, ${s.maturity[i]}`)),
].join('\n');

export const DEFAULT_PLAN_TEXT = [
  'ReportDate, Milestone, PlannedMargin',
  ...REPORTS.map((r) => `${r.date}, ${r.milestone}, ${Math.round(r.planned * 100)}%`),
].join('\n');

export const DEFAULT_ALLOCATIONS_TEXT = ['Subsystem, Allocation', ...SUBSYSTEMS.map((s) => `${s.name}, ${s.allocation}`)].join(
  '\n',
);

export const DEFAULT_LIMIT = MASS_LIMIT;
export const DEFAULT_ALLOWANCES: Record<Maturity, number> = { ...GROWTH_ALLOWANCE };

interface Row {
  date: string;
  item: string;
  cbe: number;
  maturity: Maturity;
}

const splitLine = (line: string) => line.split(/\t|,|;/).map((c) => c.trim());
const lines = (text: string) =>
  text
    .split(/\r?\n/)
    .map((l, i) => ({ l: l.trim(), n: i + 1 }))
    .filter((x) => x.l);

function parseNumber(s: string | undefined): number | null {
  if (s === undefined) return null;
  const n = Number(s.replace(/[\s%]/g, ''));
  return s.trim() !== '' && Number.isFinite(n) ? n : null;
}

// Accepts 2026-01-31, 2026/1/31, or 1/31/2026 (US order), and returns YYYY-MM-DD.
export function parseDate(s: string): string | null {
  let y: number, m: number, d: number;
  let match = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (match) [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
  else if ((match = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/))) [y, m, d] = [Number(match[3]), Number(match[1]), Number(match[2])];
  else return null;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return dt.toISOString().slice(0, 10);
}

function parseMaturity(s: string | undefined): Maturity | null {
  const t = (s ?? '').trim().toLowerCase();
  if (!t) return null;
  return MATURITIES.find((m) => m.toLowerCase().startsWith(t) || t.startsWith(m.toLowerCase().slice(0, 4))) ?? null;
}

// Planned margin as 20%, 20, or 0.2. Bare numbers above 1 are read as percentages.
function parsePct(s: string | undefined): number | null {
  if (s === undefined) return null;
  const n = parseNumber(s);
  if (n === null) return null;
  return s.includes('%') || Math.abs(n) > 1 ? n / 100 : n;
}

export interface Parsed {
  rows: Row[];
  plan: Map<string, { milestone: string; planned: number | null }>;
  allocations: Map<string, number>;
  errors: string[];
}

export function parseInputs(rowsText: string, planText: string, allocText: string): Parsed {
  const errors: string[] = [];
  const rows: Row[] = [];
  for (const { l, n } of lines(rowsText)) {
    const [d, item, cbeS, matS] = splitLine(l);
    const date = parseDate(d ?? '');
    const cbe = parseNumber(cbeS);
    if (!date && cbe === null && n === lines(rowsText)[0].n) continue; // header
    if (!date) {
      errors.push(`Budget line ${n}: "${d}" isn't a date.`);
      continue;
    }
    if (!item) {
      errors.push(`Budget line ${n}: no item name.`);
      continue;
    }
    if (cbe === null || cbe < 0) {
      errors.push(`Budget line ${n}: "${cbeS ?? ''}" isn't a current best estimate.`);
      continue;
    }
    const maturity = parseMaturity(matS);
    if (!maturity) {
      errors.push(`Budget line ${n}: maturity "${matS ?? ''}" should be Estimated, Calculated, or Measured.`);
      continue;
    }
    rows.push({ date, item, cbe, maturity });
  }

  const plan = new Map<string, { milestone: string; planned: number | null }>();
  for (const { l, n } of lines(planText)) {
    const [d, milestone, pS] = splitLine(l);
    const date = parseDate(d ?? '');
    if (!date) {
      if (n !== lines(planText)[0].n) errors.push(`Plan line ${n}: "${d}" isn't a date.`);
      continue;
    }
    const planned = pS ? parsePct(pS) : null;
    if (pS && planned === null) errors.push(`Plan line ${n}: "${pS}" isn't a margin percentage.`);
    plan.set(date, { milestone: milestone || date, planned });
  }

  const allocations = new Map<string, number>();
  for (const { l, n } of lines(allocText)) {
    const [item, aS] = splitLine(l);
    const a = parseNumber(aS);
    if (a === null) {
      if (n !== lines(allocText)[0].n) errors.push(`Allocation line ${n}: "${aS ?? ''}" isn't a number.`);
      continue;
    }
    allocations.set(item.toLowerCase(), a);
  }

  return { rows, plan, allocations, errors };
}

export interface ReportResult {
  date: string;
  label: string;
  cbe: number;
  predicted: number;
  allowance: number;
  margin: number;
  marginPct: number;
  cbeOnlyMarginPct: number;
  planned: number | null;
  status: Status;
  items: {
    name: string;
    cbe: number;
    maturity: Maturity;
    predicted: number;
    allocation: number | null;
    margin: number | null;
  }[];
}

export interface TpmResult {
  reports: ReportResult[];
  warnings: string[];
  reserve: number | null;
}

// Red: over the limit. Amber: positive but below the planned profile. With no plan for a
// report, only Red and Green are possible.
export function status(marginPct: number, planned: number | null): Status {
  if (marginPct < 0) return 'Red';
  return planned !== null && marginPct < planned ? 'Amber' : 'Green';
}

export function calculate(p: Parsed, limit: number, allowances: Record<Maturity, number>): TpmResult {
  const warnings: string[] = [];
  const dates = [...new Set(p.rows.map((r) => r.date))].sort();
  const seen = new Map<string, string>(); // item (lower case) -> display name

  const reports = dates.map((date) => {
    const byItem = new Map<string, { name: string; cbe: number; maturity: Maturity }>();
    for (const r of p.rows.filter((r) => r.date === date)) {
      const key = r.item.toLowerCase();
      const prev = byItem.get(key);
      if (prev) {
        warnings.push(`${r.item} appears more than once on ${date}; the rows are added together.`);
        prev.cbe += r.cbe;
      } else byItem.set(key, { name: r.item, cbe: r.cbe, maturity: r.maturity });
    }
    const missing = [...seen.keys()].filter((k) => !byItem.has(k));
    if (missing.length)
      warnings.push(
        `${missing.map((k) => seen.get(k)).join(', ')} ${missing.length === 1 ? 'is' : 'are'} missing from ${date}. Each report should be a full snapshot, so the total for that date leaves ${missing.length === 1 ? 'it' : 'them'} out.`,
      );
    for (const [k, v] of byItem) if (!seen.has(k)) seen.set(k, v.name);

    const items = [...byItem.entries()].map(([key, v]) => {
      const predicted = v.cbe * (1 + allowances[v.maturity]);
      const allocation = p.allocations.get(key) ?? null;
      return { ...v, predicted, allocation, margin: allocation === null ? null : allocation - predicted };
    });
    const cbe = items.reduce((a, i) => a + i.cbe, 0);
    const predicted = items.reduce((a, i) => a + i.predicted, 0);
    const margin = limit - predicted;
    const marginPct = limit ? margin / limit : 0;
    const plan = p.plan.get(date);
    const planned = plan?.planned ?? null;
    return {
      date,
      label: plan?.milestone ?? date,
      cbe,
      predicted,
      allowance: predicted - cbe,
      margin,
      marginPct,
      cbeOnlyMarginPct: limit ? (limit - cbe) / limit : 0,
      planned,
      status: status(marginPct, planned),
      items,
    };
  });

  const unplanned = reports.filter((r) => r.planned === null).map((r) => r.date);
  if (reports.length && unplanned.length)
    warnings.push(
      `No planned margin for ${unplanned.join(', ')}, so ${unplanned.length === 1 ? 'that report' : 'those reports'} can only be green or red.`,
    );
  const orphanPlan = [...p.plan.keys()].filter((d) => !dates.includes(d));
  if (orphanPlan.length)
    warnings.push(`The plan has dates with no budget rows: ${orphanPlan.join(', ')}. Plan dates must match report dates exactly.`);
  const latest = reports[reports.length - 1];
  if (latest && p.allocations.size) {
    const unallocated = latest.items.filter((i) => i.allocation === null).map((i) => i.name);
    if (unallocated.length) warnings.push(`No allocation for ${unallocated.join(', ')}.`);
  }

  const allocTotal = [...p.allocations.values()].reduce((a, v) => a + v, 0);
  return {
    reports,
    warnings: [...new Set(warnings)],
    reserve: p.allocations.size ? limit - allocTotal : null,
  };
}

// Measure and table names follow the TPM tutorial, with the parameter and unit swapped in.
export function generateDax(name: string, unit: string, limit: number, allowances: Record<Maturity, number>): string {
  const ident = (s: string) => s.replace(/[^A-Za-z0-9_]/g, '') || 'X';
  const n = name.trim() || 'Mass';
  const u = unit.trim() || 'kg';
  const table = `${ident(n)}Reports`;
  const cbeCol = `CBE_${ident(u)}`;
  const allocCol = `Allocation_${ident(u)}`;
  const m = (label: string) => `[${label} (${u})]`;
  const fmt = (v: number) => String(Math.round(v * 10000) / 10000);
  return [
    `-- Tables: ${table} (ReportDate, Subsystem, ${cbeCol}, Maturity), Reports (ReportDate, Milestone,`,
    `-- PlannedMarginPct), Subsystems (Subsystem, ${allocCol}), and this calculated table:`,
    'Maturity =',
    'DATATABLE(',
    '    "Maturity", STRING,',
    '    "GrowthAllowance", DOUBLE,',
    '    {',
    ...MATURITIES.map((mt, i) => `        { "${mt}", ${fmt(allowances[mt])} }${i < MATURITIES.length - 1 ? ',' : ''}`),
    '    }',
    ')',
    '',
    `${n} Limit (${u}) = ${fmt(limit)}`,
    '',
    `CBE (${u}) =`,
    'VAR LatestDate = MAX(Reports[ReportDate])',
    'RETURN',
    `    CALCULATE(SUM(${table}[${cbeCol}]), Reports[ReportDate] = LatestDate)`,
    '',
    `Predicted ${n} (${u}) =`,
    'VAR LatestDate = MAX(Reports[ReportDate])',
    'RETURN',
    '    CALCULATE(',
    '        SUMX(',
    `            ${table},`,
    `            ${table}[${cbeCol}] * (1 + RELATED(Maturity[GrowthAllowance]))`,
    '        ),',
    '        Reports[ReportDate] = LatestDate',
    '    )',
    '',
    `Growth Allowance (${u}) =`,
    `${m(`Predicted ${n}`)} - ${m('CBE')}`,
    '',
    `Margin (${u}) =`,
    `${m(`${n} Limit`)} - ${m(`Predicted ${n}`)}`,
    '',
    'Margin % =',
    `DIVIDE(${m('Margin')}, ${m(`${n} Limit`)})`,
    '',
    'Planned Margin % =',
    'LOOKUPVALUE(',
    '    Reports[PlannedMarginPct],',
    '    Reports[ReportDate], MAX(Reports[ReportDate])',
    ')',
    '',
    'TPM Status =',
    'VAR Actual = [Margin %]',
    'VAR Planned = [Planned Margin %]',
    'RETURN',
    '    SWITCH(',
    '        TRUE(),',
    `        ISBLANK(${m(`Predicted ${n}`)}), BLANK(),`,
    '        Actual < 0, "Red",',
    '        Actual < Planned, "Amber",',
    '        "Green"',
    '    )',
    '',
    `Allocation (${u}) =`,
    `SUM(Subsystems[${allocCol}])`,
    '',
    `Allocation Margin (${u}) =`,
    `${m('Allocation')} - ${m(`Predicted ${n}`)}`,
  ].join('\n');
}
