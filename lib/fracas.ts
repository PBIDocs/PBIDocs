// FRACAS (failure reporting, analysis, and corrective action) example: the 19 failures from
// the reliability growth tutorial (public/downloads/reliability-growth-dashboard/failures.csv)
// tracked as reports from opened to closed. Used by the FRACAS pattern page and diagram.

export const STATUS_DATE = '2026-11-30';

export interface FracasReport {
  id: string;
  subsystem: string;
  description: string;
  classification: 'Relevant' | 'Non-relevant';
  opened: string;
  closed: string | null;
}

export const REPORTS: FracasReport[] = [
  { id: 'F01', subsystem: 'Pump', description: 'Shaft seal leak at startup', classification: 'Relevant', opened: '2026-02-04', closed: '2026-02-25' },
  { id: 'F02', subsystem: 'Controller', description: 'Firmware watchdog reset under load', classification: 'Relevant', opened: '2026-02-08', closed: '2026-03-14' },
  { id: 'F03', subsystem: 'Valve', description: 'Relief valve chatter above 180 bar', classification: 'Relevant', opened: '2026-02-12', closed: '2026-03-02' },
  { id: 'F04', subsystem: 'Sensor', description: 'Pressure transducer drift out of tolerance', classification: 'Relevant', opened: '2026-02-23', closed: '2026-04-09' },
  { id: 'F05', subsystem: 'Test stand', description: 'Facility power supply trip', classification: 'Non-relevant', opened: '2026-02-28', closed: '2026-03-03' },
  { id: 'F06', subsystem: 'Pump', description: 'Bearing temperature exceedance', classification: 'Relevant', opened: '2026-03-10', closed: '2026-05-01' },
  { id: 'F07', subsystem: 'Harness', description: 'Connector pin fretting', classification: 'Relevant', opened: '2026-03-23', closed: null },
  { id: 'F08', subsystem: 'Controller', description: 'ADC channel saturation', classification: 'Relevant', opened: '2026-04-05', closed: '2026-05-15' },
  { id: 'F09', subsystem: 'Valve', description: 'Solenoid coil open circuit', classification: 'Relevant', opened: '2026-04-26', closed: '2026-05-24' },
  { id: 'F10', subsystem: 'Test stand', description: 'Operator set wrong duty cycle', classification: 'Non-relevant', opened: '2026-04-29', closed: '2026-04-30' },
  { id: 'F11', subsystem: 'Pump', description: 'Shaft seal leak at operating temperature', classification: 'Relevant', opened: '2026-05-14', closed: '2026-07-16' },
  { id: 'F12', subsystem: 'Sensor', description: 'Temperature sensor intermittent', classification: 'Relevant', opened: '2026-06-13', closed: null },
  { id: 'F13', subsystem: 'Test stand', description: 'Data recorder dropout', classification: 'Non-relevant', opened: '2026-06-28', closed: '2026-06-30' },
  { id: 'F14', subsystem: 'Controller', description: 'CAN bus timeout', classification: 'Relevant', opened: '2026-07-05', closed: '2026-08-10' },
  { id: 'F15', subsystem: 'Valve', description: 'Spool sticking after cold soak', classification: 'Relevant', opened: '2026-07-22', closed: '2026-09-08' },
  { id: 'F16', subsystem: 'Harness', description: 'Chafed cable at bracket', classification: 'Relevant', opened: '2026-09-02', closed: null },
  { id: 'F17', subsystem: 'Test stand', description: 'Hydraulic supply hose burst', classification: 'Non-relevant', opened: '2026-09-12', closed: '2026-09-17' },
  { id: 'F18', subsystem: 'Pump', description: 'Inlet cavitation at high flow', classification: 'Relevant', opened: '2026-09-25', closed: null },
  { id: 'F19', subsystem: 'Controller', description: 'Power stage overcurrent trip', classification: 'Relevant', opened: '2026-10-31', closed: null },
];

const day = (iso: string) => Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10))) / 864e5;
export const daysBetween = (a: string, b: string) => day(b) - day(a);

export const isOpenAt = (r: FracasReport, asOf: string) => r.opened <= asOf && (r.closed === null || r.closed > asOf);

export const AGE_BUCKETS = [
  { label: '0–30', min: 0, max: 30 },
  { label: '31–60', min: 31, max: 60 },
  { label: '61–90', min: 61, max: 90 },
  { label: 'Over 90', min: 91, max: Infinity },
];

const monthEnd = (y: number, m: number) => new Date(Date.UTC(y, m + 1, 0)).toISOString().slice(0, 10);

// Feb through Nov 2026: reports opened and closed in each month, and open at month end.
export const MONTHS = Array.from({ length: 10 }, (_, i) => {
  const end = monthEnd(2026, i + 1);
  const start = `${end.slice(0, 8)}01`;
  const inMonth = (d: string | null) => d !== null && d >= start && d <= end;
  return {
    label: new Date(`${end}T00:00:00Z`).toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }),
    end,
    opened: REPORTS.filter((r) => inMonth(r.opened)).length,
    closed: REPORTS.filter((r) => inMonth(r.closed)).length,
    open: REPORTS.filter((r) => isOpenAt(r, end)).length,
  };
});

export const OPEN_NOW = REPORTS.filter((r) => isOpenAt(r, STATUS_DATE)).map((r) => ({
  ...r,
  age: daysBetween(r.opened, STATUS_DATE),
}));

export const AGING = AGE_BUCKETS.map((b) => ({
  ...b,
  count: OPEN_NOW.filter((r) => r.age >= b.min && r.age <= b.max).length,
}));

const closedReports = REPORTS.filter((r) => r.closed !== null && r.closed <= STATUS_DATE);
const mean = (xs: number[]) => xs.reduce((a, x) => a + x, 0) / xs.length;
export const MEAN_DAYS_TO_CLOSE = mean(closedReports.map((r) => daysBetween(r.opened, r.closed!)));
export const MEAN_DAYS_TO_CLOSE_RELEVANT = mean(
  closedReports.filter((r) => r.classification === 'Relevant').map((r) => daysBetween(r.opened, r.closed!)),
);
export const MEAN_AGE_OPEN = mean(OPEN_NOW.map((r) => r.age));
export const LAST_CLOSED = closedReports.reduce((a, r) => (r.closed! > a ? r.closed! : a), '');
