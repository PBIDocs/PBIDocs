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
