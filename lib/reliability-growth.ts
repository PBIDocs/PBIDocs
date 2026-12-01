// Crow-AMSAA reliability growth: the example test program behind the reliability growth
// pattern page and diagram. A power-law NHPP, N(t) = lambda * t^beta, fitted by maximum
// likelihood to a time-terminated test (test time T may run past the last failure):
//   beta = n / sum(ln(T / t_i)),  lambda = n / T^beta
//   cumulative MTBF = T / n,  instantaneous MTBF = 1 / (lambda * beta * T^(beta - 1)) = T / (n * beta)

export const TEST_HOURS = 2000;
export const TARGET_MTBF = 250;

// Cumulative test hours at each relevant failure.
export const FAILURE_HOURS = [12, 46, 71, 147, 255, 351, 443, 594, 721, 935, 1092, 1213, 1513, 1679, 1934];

export function crowAmsaa(times: number[], T: number) {
  const n = times.length;
  const beta = n / times.reduce((a, t) => a + Math.log(T / t), 0);
  const lambda = n / T ** beta;
  return {
    n,
    beta,
    lambda,
    growthRate: 1 - beta,
    cumulativeMtbf: T / n,
    instantaneousMtbf: T / (n * beta),
  };
}

// Instantaneous MTBF of the fitted curve at t test hours.
export const instMtbfAt = (t: number, lambda: number, beta: number) => t ** (1 - beta) / (lambda * beta);

// Test hours at which the fitted instantaneous MTBF reaches the target (growth only, beta < 1).
export const hoursToReach = (target: number, lambda: number, beta: number) =>
  beta < 1 ? (target * lambda * beta) ** (1 / (1 - beta)) : null;

export const FIT = crowAmsaa(FAILURE_HOURS, TEST_HOURS);
export const REACH_HOURS = hoursToReach(TARGET_MTBF, FIT.lambda, FIT.beta)!;

// ---- Reliability Growth Calculator (tool) ----

export const DEFAULT_TIMES_TEXT = ['TestHours', ...FAILURE_HOURS.map(String)].join('\n');

// One failure per line: cumulative test hours, optionally followed by a description (comma or tab).
export function parseFailureTimes(text: string) {
  const times: number[] = [];
  const errors: string[] = [];
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim();
    if (!line) return;
    const first = line.split(/\t|,|;/)[0].trim().replace(/\s/g, '');
    const n = Number(first);
    if (first === '' || !Number.isFinite(n)) {
      if (times.length || errors.length || i > 0) errors.push(`Line ${i + 1}: "${first}" isn't a number of test hours.`);
      return;
    }
    if (n <= 0) {
      errors.push(`Line ${i + 1}: test hours must be above zero.`);
      return;
    }
    times.push(n);
  });
  return { times: times.sort((a, b) => a - b), errors };
}

export function analyzeGrowth(times: number[], T: number, target: number) {
  const warnings: string[] = [];
  if (times.length < 2) return { fit: null, reach: null, warnings: ['Enter at least two failure times.'] };
  const last = times[times.length - 1];
  if (T < last) warnings.push(`Total test hours (${T.toLocaleString('en-US')}) is before the last failure (${last.toLocaleString('en-US')}). It should be how long the test ran in all.`);
  const fit = crowAmsaa(times, Math.max(T, last));
  if (!Number.isFinite(fit.beta)) return { fit: null, reach: null, warnings: [...warnings, "Every failure is at the end of the test, so there is no growth curve to fit. Total test hours should be later than the failures."] };
  if (times.length < 6) warnings.push(`Only ${times.length} failures: β is very uncertain, and the maximum likelihood estimate is biased for small samples. Treat these numbers as rough.`);
  if (fit.beta >= 1) warnings.push(`β is ${fit.beta.toFixed(2)}: failures aren't arriving more slowly, so there's no growth to project. More testing alone won't reach the requirement.`);
  const reach = hoursToReach(target, fit.lambda, fit.beta);
  return { fit, reach, warnings };
}

export function generateGrowthDax(T: number, target: number, axisMax: number): string {
  const step = Math.max(1, Math.round(axisMax / 30 / 10) * 10);
  return [
    '-- Failures table: one row per relevant failure, TestHours = cumulative test hours at the failure',
    'Relevant Failures =',
    'COUNTROWS(Failures)',
    '',
    `Total Test Hours = ${T}`,
    '',
    `MTBF Requirement = ${target}`,
    '',
    'Growth Beta =',
    'VAR T = [Total Test Hours]',
    'VAR N = [Relevant Failures]',
    'RETURN',
    '    DIVIDE(N, SUMX(Failures, LN(DIVIDE(T, Failures[TestHours]))))',
    '',
    'Growth Lambda =',
    'DIVIDE([Relevant Failures], POWER([Total Test Hours], [Growth Beta]))',
    '',
    'Cumulative MTBF =',
    'DIVIDE([Total Test Hours], [Relevant Failures])',
    '',
    'Instantaneous MTBF =',
    'DIVIDE([Total Test Hours], [Relevant Failures] * [Growth Beta])',
    '',
    'Test Hours to Reach Target =',
    'VAR Target = [MTBF Requirement]',
    'VAR B = [Growth Beta]',
    'VAR L = [Growth Lambda]',
    'RETURN',
    '    IF(B < 1, POWER(Target * L * B, DIVIDE(1, 1 - B)))',
    '',
    'Additional Test Hours =',
    'VAR Reach = [Test Hours to Reach Target]',
    'RETURN',
    '    IF(NOT ISBLANK(Reach), MAX(0, Reach - [Total Test Hours]))',
    '',
    `-- For the chart: Hours Axis = GENERATESERIES(0, ${axisMax}, ${step}), not related to Failures`,
    'Instantaneous MTBF at Hours =',
    "VAR H = MAX('Hours Axis'[Value])",
    'VAR B = [Growth Beta]',
    'VAR L = [Growth Lambda]',
    'RETURN',
    '    IF(H > 0, DIVIDE(POWER(H, 1 - B), L * B))',
  ].join('\n');
}
