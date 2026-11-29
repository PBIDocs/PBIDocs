// Technical Performance Measure (TPM) mass budget: the dataset behind the TPM tutorial,
// pattern page, and diagram. Matches public/downloads/tpm-mass-budget-dashboard/*.csv.
// Growth allowances are illustrative; a real program takes them from its mass properties
// control plan (for example, one based on ANSI/AIAA S-120A).

export type Maturity = 'Estimated' | 'Calculated' | 'Measured';

export const MASS_LIMIT = 500; // kg, launch vehicle not-to-exceed

export const GROWTH_ALLOWANCE: Record<Maturity, number> = {
  Estimated: 0.2,
  Calculated: 0.1,
  Measured: 0.02,
};

export const REPORTS = [
  { date: '2026-01-31', milestone: 'SRR', planned: 0.2 },
  { date: '2026-04-30', milestone: 'Q2', planned: 0.18 },
  { date: '2026-07-31', milestone: 'PDR', planned: 0.15 },
  { date: '2026-10-31', milestone: 'Q4', planned: 0.12 },
  { date: '2027-01-31', milestone: 'CDR', planned: 0.09 },
  { date: '2027-04-30', milestone: 'Q6', planned: 0.06 },
] as const;

const E: Maturity = 'Estimated';
const C: Maturity = 'Calculated';
const M: Maturity = 'Measured';

export const SUBSYSTEMS: { name: string; allocation: number; cbe: number[]; maturity: Maturity[] }[] = [
  { name: 'Structure', allocation: 110, cbe: [84, 88, 95, 99, 102, 103], maturity: [E, E, C, C, C, M] },
  { name: 'Power', allocation: 80, cbe: [58, 61, 66, 69, 71, 71], maturity: [E, E, C, C, M, M] },
  { name: 'Avionics', allocation: 45, cbe: [31, 33, 36, 38, 39, 39], maturity: [E, E, C, C, M, M] },
  { name: 'Propulsion', allocation: 70, cbe: [54, 55, 59, 61, 62, 62], maturity: [E, E, C, C, C, M] },
  { name: 'Thermal', allocation: 30, cbe: [20, 21, 23, 26, 27, 27], maturity: [E, E, E, C, C, M] },
  { name: 'Payload', allocation: 90, cbe: [62, 65, 80, 88, 99, 86], maturity: [E, E, E, C, C, C] },
  { name: 'Harness', allocation: 25, cbe: [15, 17, 20, 23, 26, 25], maturity: [E, E, E, E, C, C] },
];

export type Status = 'Green' | 'Amber' | 'Red';

// Red: predicted mass exceeds the limit. Amber: margin positive but below the planned profile.
export function tpmStatus(marginPct: number, plannedPct: number): Status {
  return marginPct < 0 ? 'Red' : marginPct < plannedPct ? 'Amber' : 'Green';
}

export const predicted = (cbe: number, m: Maturity) => cbe * (1 + GROWTH_ALLOWANCE[m]);

export function reportSummary(i: number) {
  const cbe = SUBSYSTEMS.reduce((a, s) => a + s.cbe[i], 0);
  const pred = SUBSYSTEMS.reduce((a, s) => a + predicted(s.cbe[i], s.maturity[i]), 0);
  const margin = MASS_LIMIT - pred;
  const marginPct = margin / MASS_LIMIT;
  const planned = REPORTS[i].planned;
  return {
    ...REPORTS[i],
    cbe,
    predicted: pred,
    allowance: pred - cbe,
    margin,
    marginPct,
    cbeOnlyMarginPct: (MASS_LIMIT - cbe) / MASS_LIMIT,
    status: tpmStatus(marginPct, planned),
  };
}

export const SUMMARIES = REPORTS.map((_, i) => reportSummary(i));

export function subsystemsAt(i: number) {
  return SUBSYSTEMS.map((s) => {
    const pred = predicted(s.cbe[i], s.maturity[i]);
    return { name: s.name, allocation: s.allocation, cbe: s.cbe[i], maturity: s.maturity[i], predicted: pred, margin: s.allocation - pred };
  });
}
