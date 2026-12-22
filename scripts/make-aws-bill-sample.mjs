// Generates public/samples/aws-focus-sample.csv: a made-up company's AWS bill
// in the FOCUS format, for the "Try it with sample data" button on
// /tools/aws-bill-check. Deterministic, so re-running gives the same file.
//
//   node scripts/make-aws-bill-sample.mjs

import { writeFileSync, mkdirSync } from 'node:fs';

let seed = 42;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const jitter = (x, pct = 0.12) => x * (1 + (rand() * 2 - 1) * pct);

const accounts = [
  { id: '210987654321', name: 'prod-web', team: 'web', env: 'prod' },
  { id: '310987654321', name: 'prod-data', team: 'data', env: 'prod' },
  { id: '410987654321', name: 'staging', team: 'platform', env: 'staging' },
  { id: '510987654321', name: 'shared-services', team: 'platform', env: 'prod' },
  { id: '610987654321', name: 'sandbox', team: null, env: 'dev' },
];

// Daily on-demand cost by account and service, before noise
const services = [
  { name: 'Amazon Elastic Compute Cloud', cat: 'Compute', daily: { 'prod-web': 1150, 'prod-data': 820, staging: 260, 'shared-services': 140, sandbox: 95 }, sp: true },
  { name: 'Amazon Relational Database Service', cat: 'Databases', daily: { 'prod-web': 520, 'prod-data': 610, staging: 120 } },
  { name: 'Amazon Simple Storage Service', cat: 'Storage', daily: { 'prod-web': 90, 'prod-data': 410, 'shared-services': 75, sandbox: 12 } },
  { name: 'Amazon Elastic Kubernetes Service', cat: 'Compute', daily: { 'prod-web': 140, staging: 70 } },
  { name: 'Amazon CloudFront', cat: 'Networking', daily: { 'prod-web': 210 } },
  { name: 'AWS Data Transfer', cat: 'Networking', daily: { 'prod-web': 160, 'prod-data': 95 } },
  { name: 'AWS Lambda', cat: 'Compute', daily: { 'prod-web': 45, 'prod-data': 30, sandbox: 8 } },
  { name: 'Amazon CloudWatch', cat: 'Management and Governance', daily: { 'prod-web': 55, 'prod-data': 40, 'shared-services': 35 } },
  { name: 'Amazon DynamoDB', cat: 'Databases', daily: { 'prod-web': 75 } },
  { name: 'Amazon Redshift', cat: 'Analytics', daily: { 'prod-data': 330 } },
];

const regions = ['us-east-1', 'us-west-2'];
const BILLING_ACCOUNT = '110987654321';
const SP_DAILY_FEE = 1400; // a no-upfront Compute Savings Plan
const SP_DISCOUNT = 0.28;

const header = [
  'BillingAccountId', 'BillingCurrency', 'BillingPeriodStart', 'ChargePeriodStart', 'ChargePeriodEnd',
  'ChargeCategory', 'ChargeFrequency', 'ProviderName', 'ServiceName', 'ServiceCategory',
  'SubAccountId', 'SubAccountName', 'RegionId', 'BilledCost', 'EffectiveCost', 'ListCost', 'Tags',
];
const rows = [header.join(',')];
const q = (s) => (s === null || s === undefined ? '' : /[",\n]/.test(s) ? `"${String(s).replace(/"/g, '""')}"` : String(s));
const money = (x) => x.toFixed(4);

function push({ date, category = 'Usage', frequency = 'Usage-Based', service, serviceCat, account, region, billed, effective, list, tags }) {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + 1);
  rows.push(
    [
      BILLING_ACCOUNT, 'USD', `${date.slice(0, 7)}-01 00:00:00`, `${date} 00:00:00`, `${next.toISOString().slice(0, 10)} 00:00:00`,
      category, frequency, 'AWS', service, serviceCat, account?.id ?? '', account?.name ?? '', region ?? '',
      money(billed), money(effective), money(list), tags ? JSON.stringify(tags) : '',
    ].map(q).join(','),
  );
}

const start = new Date('2026-09-01T00:00:00Z');
const end = new Date('2026-11-30T00:00:00Z');
for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
  const date = d.toISOString().slice(0, 10);
  const month = d.getUTCMonth() + 1;
  const day = d.getUTCDate();
  const weekend = [0, 6].includes(d.getUTCDay());
  let spCoveredOnDemand = 0;

  for (const s of services) {
    for (const a of accounts) {
      let base = s.daily[a.name];
      if (!base) continue;
      // Story: prod-data launches new EC2 instances on Nov 6, Redshift grows each month,
      // and sandbox spend creeps up because nobody owns it
      if (s.name === 'Amazon Elastic Compute Cloud' && a.name === 'prod-data' && month === 11 && day >= 6) base *= 1.75;
      if (s.name === 'Amazon Redshift') base *= 1 + (month - 9) * 0.12;
      if (a.name === 'sandbox') base *= 1 + (month - 9) * 0.35;
      if (weekend && a.env !== 'prod') base *= 0.6;

      for (const region of regions) {
        const share = region === 'us-east-1' ? 0.78 : 0.22;
        const list = jitter(base * share);
        // 1 in 12 resources in tagged accounts is missing its team tag
        const untagged = !a.team || rand() < 0.08;
        const tags = untagged ? { environment: a.env } : { team: a.team, environment: a.env, 'cost-center': a.team === 'data' ? 'CC-420' : 'CC-310' };
        if (s.sp && a.env === 'prod' && region === 'us-east-1') {
          // Prod EC2 in us-east-1 is covered by the Savings Plan: billed $0, effective = discounted cost
          const covered = list * 0.85;
          spCoveredOnDemand += covered;
          push({ date, service: s.name, serviceCat: s.cat, account: a, region, billed: 0, effective: covered * (1 - SP_DISCOUNT), list: covered, tags });
          push({ date, service: s.name, serviceCat: s.cat, account: a, region, billed: list - covered, effective: list - covered, list: list - covered, tags });
        } else {
          const billed = list * (s.name === 'Amazon Relational Database Service' && a.env === 'prod' ? 0.7 : 1);
          push({ date, service: s.name, serviceCat: s.cat, account: a, region, billed, effective: billed, list, tags });
        }
      }
    }
  }

  // The Savings Plan's daily fee: billed in full, the unused part shows as effective cost
  const used = Math.min(SP_DAILY_FEE, spCoveredOnDemand * (1 - SP_DISCOUNT));
  push({
    date, category: 'Purchase', frequency: 'Recurring', service: 'Savings Plans for AWS Compute usage', serviceCat: 'Compute',
    account: accounts[3], region: '', billed: SP_DAILY_FEE, effective: SP_DAILY_FEE - used, list: 0, tags: null,
  });

  // AWS Support (Business), charged on the 1st
  if (day === 1) {
    push({ date, frequency: 'Recurring', service: 'AWS Support (Business)', serviceCat: 'Management and Governance', account: accounts[3], region: '', billed: 5200, effective: 5200, list: 5200, tags: null });
  }
  // A one-off promotional credit in October
  if (date === '2026-10-15') {
    push({ date, category: 'Credit', frequency: 'One-Time', service: 'Amazon Redshift', serviceCat: 'Analytics', account: accounts[1], region: 'us-east-1', billed: -3000, effective: -3000, list: 0, tags: null });
  }
  // Sales tax on the last day of each month
  const tomorrow = new Date(d);
  tomorrow.setUTCDate(day + 1);
  if (tomorrow.getUTCDate() === 1) {
    push({ date, category: 'Tax', frequency: 'One-Time', service: 'Tax', serviceCat: 'Other', account: accounts[3], region: '', billed: 2900 + month * 110, effective: 2900 + month * 110, list: 0, tags: null });
  }
}

mkdirSync('public/samples', { recursive: true });
writeFileSync('public/samples/aws-focus-sample.csv', rows.join('\n') + '\n');
console.log(`Wrote ${rows.length - 1} rows to public/samples/aws-focus-sample.csv`);
