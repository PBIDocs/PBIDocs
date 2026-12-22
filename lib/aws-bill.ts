// AWS bill check: reads an AWS billing export in the browser and summarises it.
//
// Supports the FOCUS export (any provider that exports FOCUS, AWS first),
// CUR 2.0 (Data Exports "standard") and legacy CUR, as CSV, gzipped CSV or Parquet.
// Nothing is uploaded: files are streamed and aggregated in memory.

export type Format = 'focus' | 'cur2' | 'cur1';
export type Metric = 'billed' | 'effective';

// [billed, effective, list]
type Amounts = [number, number, number];

export interface Bucket {
  key: string;
  billed: number;
  effective: number;
  list: number;
}

export interface MonthBucket extends Bucket {
  days: number; // days of the month with data
  daysInMonth: number;
  partial: boolean;
}

export interface TagSummary {
  key: string;
  tagged: Amounts; // all rows with this tag
  taggedCharges: Amounts; // positive amounts only, for the untagged share
  values: Bucket[];
}

export interface Mover {
  kind: 'Service' | 'Account';
  key: string;
  previous: number;
  latest: number; // run-rate when the latest month is partial
  change: number;
}

export interface BillSummary {
  format: Format;
  fileName: string;
  rows: number;
  skipped: number;
  currency: string;
  providers: string[];
  hasEffective: boolean;
  hasList: boolean;
  firstDate: string;
  lastDate: string;
  total: Bucket;
  charges: Amounts; // positive amounts only: the bill before credits
  months: MonthBucket[];
  days: Bucket[];
  services: Bucket[];
  accounts: Bucket[];
  regions: Bucket[];
  categories: Bucket[];
  tags: TagSummary[];
  // month x service and month x account, for movers and the CSV download
  monthService: Map<string, Map<string, Amounts>>;
  monthAccount: Map<string, Map<string, Amounts>>;
  daily: Map<string, Amounts>; // "date|account|service|region|category" -> amounts
}

// ---------- header detection ----------

const norm = (h: string) => h.toLowerCase().replace(/[^a-z0-9]/g, '');

interface Columns {
  format: Format;
  date: number;
  billed: number;
  effective: number;
  list: number;
  service: number[];
  accountId: number;
  accountName: number;
  region: number[];
  category: number;
  tags: number; // one column holding all tags (FOCUS, CUR 2.0)
  tagColumns: { index: number; key: string }[]; // legacy CUR: one column per tag
  provider: number;
  currency: number;
}

export function detectColumns(headers: string[]): Columns | null {
  const n = headers.map(norm);
  const find = (...names: string[]) => {
    for (const name of names) {
      const i = n.indexOf(name);
      if (i >= 0) return i;
    }
    return -1;
  };
  const all = (...names: string[]) => names.map((x) => n.indexOf(x)).filter((i) => i >= 0);

  if (n.includes('billedcost') && n.includes('chargeperiodstart')) {
    return {
      format: 'focus',
      date: find('chargeperiodstart'),
      billed: find('billedcost'),
      effective: find('effectivecost'),
      list: find('listcost'),
      service: all('servicename'),
      accountId: find('subaccountid'),
      accountName: find('subaccountname'),
      region: all('regionid', 'region', 'regionname'),
      category: find('chargecategory'),
      tags: find('tags'),
      tagColumns: [],
      provider: find('providername', 'provider'),
      currency: find('billingcurrency'),
    };
  }

  if (n.includes('lineitemunblendedcost') && n.includes('lineitemusagestartdate')) {
    // Legacy CUR headers look like "lineItem/UnblendedCost"; CUR 2.0 like "line_item_unblended_cost"
    const legacy = headers.some((h) => h.includes('/'));
    const tagColumns = legacy
      ? headers
          .map((h, index) => ({ h, index }))
          .filter(({ h }) => /^resourceTags\//i.test(h))
          .map(({ h, index }) => ({ index, key: h.replace(/^resourceTags\//i, '').replace(/^user[:_]/, '') }))
      : [];
    return {
      format: legacy ? 'cur1' : 'cur2',
      date: find('lineitemusagestartdate'),
      billed: find('lineitemunblendedcost'),
      effective: -1,
      list: find('pricingpublicondemandcost'),
      service: all('productproductname', 'productservicename', 'lineitemproductcode', 'productservicecode'),
      accountId: find('lineitemusageaccountid'),
      accountName: find('lineitemusageaccountname'),
      region: all('productregioncode', 'productregion', 'productlocation'),
      category: find('lineitemlineitemtype'),
      tags: legacy ? -1 : find('resourcetags'),
      tagColumns,
      provider: -1,
      currency: find('lineitemcurrencycode'),
    };
  }
  return null;
}

// ---------- aggregation ----------

const MAX_TAG_KEYS = 60;
const MAX_TAG_VALUES = 500;
const MAX_DAILY_KEYS = 400_000;

function add(map: Map<string, Amounts>, key: string, a: Amounts) {
  const cur = map.get(key);
  if (cur) {
    cur[0] += a[0];
    cur[1] += a[1];
    cur[2] += a[2];
  } else map.set(key, [a[0], a[1], a[2]]);
}

function add2(map: Map<string, Map<string, Amounts>>, k1: string, k2: string, a: Amounts) {
  let inner = map.get(k1);
  if (!inner) map.set(k1, (inner = new Map()));
  add(inner, k2, a);
}

function isBlank(v: unknown) {
  return v === null || v === undefined || v === '' || v === 'NULL' || v === 'null';
}

function toStr(v: unknown): string {
  if (isBlank(v)) return '';
  if (v instanceof Date) return v.toISOString();
  return String(v).trim();
}

function toNum(v: unknown): number {
  if (isBlank(v)) return 0;
  if (typeof v === 'number') return v;
  if (typeof v === 'bigint') return Number(v);
  const x = Number(v);
  return Number.isFinite(x) ? x : 0;
}

function toDate(v: unknown): string {
  if (isBlank(v)) return '';
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? '' : v.toISOString().slice(0, 10);
  if (typeof v === 'bigint' || typeof v === 'number') {
    // Parquet timestamps without a logical type: guess the unit from the size
    let ms = Number(v);
    if (ms > 1e17) ms /= 1e6;
    else if (ms > 1e14) ms /= 1e3;
    else if (ms < 1e11) ms *= 1000;
    const d = new Date(ms);
    return Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
  }
  const s = String(v).trim();
  return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : '';
}

function parseTags(v: unknown): [string, string][] {
  if (isBlank(v)) return [];
  let obj: unknown = v;
  if (typeof v === 'string') {
    const s = v.trim();
    if (!s.startsWith('{') && !s.startsWith('[')) return [];
    try {
      obj = JSON.parse(s);
    } catch {
      return [];
    }
  }
  const out: [string, string][] = [];
  const push = (k: unknown, val: unknown) => {
    const key = toStr(k).replace(/^user[:_]/, '');
    const value = toStr(val);
    if (key && value) out.push([key, value]);
  };
  if (obj instanceof Map) obj.forEach((val, k) => push(k, val));
  else if (Array.isArray(obj)) {
    for (const item of obj) {
      if (Array.isArray(item)) push(item[0], item[1]);
      else if (item && typeof item === 'object') {
        const r = item as Record<string, unknown>;
        push(r.key ?? r.Key, r.value ?? r.Value);
      }
    }
  } else if (obj && typeof obj === 'object') {
    for (const [k, val] of Object.entries(obj as Record<string, unknown>)) push(k, val);
  }
  return out;
}

const SERVICE_NAMES: Record<string, string> = {
  AmazonEC2: 'Amazon Elastic Compute Cloud',
  AmazonS3: 'Amazon Simple Storage Service',
  AmazonRDS: 'Amazon Relational Database Service',
  AWSLambda: 'AWS Lambda',
  AmazonCloudFront: 'Amazon CloudFront',
  AmazonDynamoDB: 'Amazon DynamoDB',
  AmazonEKS: 'Amazon Elastic Kubernetes Service',
  AmazonECS: 'Amazon Elastic Container Service',
  AmazonVPC: 'Amazon Virtual Private Cloud',
  AWSDataTransfer: 'AWS Data Transfer',
  AmazonCloudWatch: 'Amazon CloudWatch',
  AmazonRedshift: 'Amazon Redshift',
  AmazonElastiCache: 'Amazon ElastiCache',
  AmazonSageMaker: 'Amazon SageMaker',
  AmazonAthena: 'Amazon Athena',
  AWSGlue: 'AWS Glue',
  AmazonSNS: 'Amazon Simple Notification Service',
  AWSQueueService: 'Amazon Simple Queue Service',
  AmazonRoute53: 'Amazon Route 53',
  AmazonEFS: 'Amazon Elastic File System',
  ComputeSavingsPlans: 'Savings Plans for AWS Compute usage',
  AWSSupportBusiness: 'AWS Support (Business)',
  AWSSupportEnterprise: 'AWS Support (Enterprise)',
};

export class BillAggregator {
  private cols: Columns;
  private fileName: string;
  rows = 0;
  skipped = 0;
  private total: Amounts = [0, 0, 0];
  private charges: Amounts = [0, 0, 0];
  private tagCharges = new Map<string, Amounts>();
  private months = new Map<string, Amounts>();
  private monthDays = new Map<string, Set<string>>();
  private days = new Map<string, Amounts>();
  private services = new Map<string, Amounts>();
  private accounts = new Map<string, Amounts>();
  private accountNames = new Map<string, string>();
  private regions = new Map<string, Amounts>();
  private categories = new Map<string, Amounts>();
  private tagTotals = new Map<string, Amounts>();
  private tagValues = new Map<string, Map<string, Amounts>>();
  private monthService = new Map<string, Map<string, Amounts>>();
  private monthAccount = new Map<string, Map<string, Amounts>>();
  private daily = new Map<string, Amounts>();
  private dailyOverflow = false;
  private providers = new Set<string>();
  private currencies = new Set<string>();

  constructor(cols: Columns, fileName: string) {
    this.cols = cols;
    this.fileName = fileName;
  }

  // `get(i)` returns the raw value of column i for the current row
  addRow(get: (i: number) => unknown) {
    const c = this.cols;
    const date = toDate(get(c.date));
    if (!date) {
      this.skipped++;
      return;
    }
    this.rows++;
    const billed = toNum(get(c.billed));
    const effective = c.effective >= 0 ? toNum(get(c.effective)) : billed;
    const list = c.list >= 0 ? toNum(get(c.list)) : 0;
    const a: Amounts = [billed, effective, list];

    const pick = (idx: number[]) => {
      for (const i of idx) {
        const s = toStr(get(i));
        if (s) return s;
      }
      return '';
    };
    let service = pick(c.service) || '(no service)';
    service = SERVICE_NAMES[service] ?? service;
    const accountId = c.accountId >= 0 ? toStr(get(c.accountId)) : '';
    const accountName = c.accountName >= 0 ? toStr(get(c.accountName)) : '';
    if (accountId && accountName) this.accountNames.set(accountId, accountName);
    const account = accountId || accountName || '(no account)';
    const region = pick(c.region) || '(global)';
    const category = (c.category >= 0 ? toStr(get(c.category)) : '') || 'Usage';
    if (c.provider >= 0) {
      const p = toStr(get(c.provider));
      if (p) this.providers.add(p);
    }
    if (c.currency >= 0) {
      const cur = toStr(get(c.currency));
      if (cur) this.currencies.add(cur);
    }

    const month = date.slice(0, 7);
    add(this.months, month, a);
    let ds = this.monthDays.get(month);
    if (!ds) this.monthDays.set(month, (ds = new Set()));
    ds.add(date);
    add(this.days, date, a);
    add(this.services, service, a);
    add(this.accounts, account, a);
    add(this.regions, region, a);
    add(this.categories, category, a);
    add2(this.monthService, month, service, a);
    add2(this.monthAccount, month, account, a);
    this.total[0] += a[0];
    this.total[1] += a[1];
    this.total[2] += a[2];
    const pos: Amounts = [Math.max(a[0], 0), Math.max(a[1], 0), Math.max(a[2], 0)];
    this.charges[0] += pos[0];
    this.charges[1] += pos[1];
    this.charges[2] += pos[2];

    const dk = `${date}|${account}|${service}|${region}|${category}`;
    if (this.daily.has(dk) || this.daily.size < MAX_DAILY_KEYS) add(this.daily, dk, a);
    else this.dailyOverflow = true;

    const tags: [string, string][] =
      c.tags >= 0
        ? parseTags(get(c.tags))
        : c.tagColumns
            .map(({ index, key }) => [key, toStr(get(index))] as [string, string])
            .filter(([, v]) => v);
    for (const [k, v] of tags) {
      if (!this.tagTotals.has(k) && this.tagTotals.size >= MAX_TAG_KEYS) continue;
      add(this.tagTotals, k, a);
      add(this.tagCharges, k, pos);
      let values = this.tagValues.get(k);
      if (!values) this.tagValues.set(k, (values = new Map()));
      add(values, values.has(v) || values.size < MAX_TAG_VALUES ? v : '(other values)', a);
    }
  }

  summary(): BillSummary {
    const toBuckets = (m: Map<string, Amounts>, label?: (k: string) => string): Bucket[] =>
      [...m.entries()].map(([key, [billed, effective, list]]) => ({
        key: label ? label(key) : key,
        billed,
        effective,
        list,
      }));
    const byCost = (a: Bucket, b: Bucket) => Math.abs(b.effective) - Math.abs(a.effective);
    const accountLabel = (id: string) => {
      const name = this.accountNames.get(id);
      return name && name !== id ? `${name} (${id})` : id;
    };

    const dayKeys = [...this.days.keys()].sort();
    const lastDate = dayKeys[dayKeys.length - 1] ?? '';
    const months: MonthBucket[] = toBuckets(this.months)
      .sort((a, b) => a.key.localeCompare(b.key))
      .map((b) => {
        const [y, m] = b.key.split('-').map(Number);
        const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
        const days = this.monthDays.get(b.key)?.size ?? 0;
        // A month the export only partly covers: the current month, or a first month starting mid-way
        const partial = days < daysInMonth;
        return { ...b, days, daysInMonth, partial };
      });

    const monthAccount = new Map<string, Map<string, Amounts>>();
    for (const [m, inner] of this.monthAccount) {
      const relabeled = new Map<string, Amounts>();
      for (const [k, v] of inner) relabeled.set(accountLabel(k), v);
      monthAccount.set(m, relabeled);
    }
    const daily = new Map<string, Amounts>();
    for (const [k, v] of this.daily) {
      const [d, acct, ...rest] = k.split('|');
      daily.set([d, accountLabel(acct), ...rest].join('|'), v);
    }

    return {
      format: this.cols.format,
      fileName: this.fileName,
      rows: this.rows,
      skipped: this.skipped,
      currency: this.currencies.size === 1 ? [...this.currencies][0] : this.currencies.size > 1 ? 'mixed' : 'USD',
      providers: this.cols.format === 'focus' ? [...this.providers] : ['AWS'],
      hasEffective: this.cols.effective >= 0,
      hasList: this.cols.list >= 0,
      firstDate: dayKeys[0] ?? '',
      lastDate,
      total: { key: 'Total', billed: this.total[0], effective: this.total[1], list: this.total[2] },
      charges: this.charges,
      months,
      days: toBuckets(this.days).sort((a, b) => a.key.localeCompare(b.key)),
      services: toBuckets(this.services).sort(byCost),
      accounts: toBuckets(this.accounts, accountLabel).sort(byCost),
      regions: toBuckets(this.regions).sort(byCost),
      categories: toBuckets(this.categories).sort(byCost),
      tags: [...this.tagTotals.entries()]
        .map(([key, tagged]) => ({
          key,
          tagged,
          taggedCharges: this.tagCharges.get(key) ?? [0, 0, 0],
          values: toBuckets(this.tagValues.get(key) ?? new Map()).sort(byCost),
        }))
        .sort((a, b) => Math.abs(b.tagged[1]) - Math.abs(a.tagged[1])),
      monthService: this.monthService,
      monthAccount,
      daily: this.dailyOverflow ? new Map() : daily,
    };
  }
}

// ---------- derived figures ----------

export function amount(b: { billed: number; effective: number }, metric: Metric) {
  return metric === 'billed' ? b.billed : b.effective;
}

// Compares the latest month with the one before. A month the export only partly
// covers is scaled to a full-month run-rate, so a month in progress isn't always "down".
// Needs at least 7 days of the latest month, or it compares the two months before.
export function movers(s: BillSummary, metric: Metric, limit = 8): { movers: Mover[]; latest?: MonthBucket; previous?: MonthBucket } {
  let months = s.months;
  const last = months[months.length - 1];
  if (last && last.partial && last.days < 7 && months.length >= 3) months = months.slice(0, -1);
  if (months.length < 2) return { movers: [] };
  const latest = months[months.length - 1];
  const previous = months[months.length - 2];
  const runRate = (m: MonthBucket) => (m.partial && m.days > 0 ? m.daysInMonth / m.days : 1);
  const scaleLatest = runRate(latest);
  const scalePrevious = runRate(previous);
  const pick = (a?: Amounts) => (a ? (metric === 'billed' ? a[0] : a[1]) : 0);
  const out: Mover[] = [];
  const compare = (kind: Mover['kind'], src: Map<string, Map<string, Amounts>>) => {
    const now = src.get(latest.key) ?? new Map();
    const before = src.get(previous.key) ?? new Map();
    for (const key of new Set([...now.keys(), ...before.keys()])) {
      const l = pick(now.get(key)) * scaleLatest;
      const p = pick(before.get(key)) * scalePrevious;
      out.push({ kind, key, previous: p, latest: l, change: l - p });
    }
  };
  compare('Service', s.monthService);
  compare('Account', s.monthAccount);
  return {
    movers: out
      .filter((m) => Math.abs(m.change) >= 0.005)
      .sort((a, b) => Math.abs(b.change) - Math.abs(a.change))
      .slice(0, limit),
    latest,
    previous,
  };
}

export function monthTotal(m: MonthBucket, metric: Metric, runRate = false) {
  const v = amount(m, metric);
  return runRate && m.partial && m.days > 0 ? (v * m.daysInMonth) / m.days : v;
}

// A Power BI-ready summary: one row per day, account, service, region and charge category.
export function summaryCsv(s: BillSummary): string | null {
  if (s.daily.size === 0) return null;
  const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const lines = ['Date,Account,Service,Region,ChargeCategory,BilledCost' + (s.hasEffective ? ',EffectiveCost' : '') + (s.hasList ? ',ListCost' : '')];
  const keys = [...s.daily.keys()].sort();
  for (const k of keys) {
    const [billed, effective, list] = s.daily.get(k)!;
    const parts = k.split('|').map(esc);
    parts.push(billed.toFixed(6));
    if (s.hasEffective) parts.push(effective.toFixed(6));
    if (s.hasList) parts.push(list.toFixed(6));
    lines.push(parts.join(','));
  }
  return lines.join('\n');
}

// ---------- file reading ----------

// Streaming CSV parser: handles quoted fields, escaped quotes and newlines in quotes.
class CsvStream {
  private field = '';
  private row: string[] = [];
  private quoted = false;
  private pendingQuote = false;
  private onRow: (row: string[]) => void;
  constructor(onRow: (row: string[]) => void) {
    this.onRow = onRow;
  }

  push(text: string) {
    let field = this.field;
    for (let i = 0; i < text.length; i++) {
      const ch = text.charCodeAt(i);
      if (this.pendingQuote) {
        this.pendingQuote = false;
        if (ch === 34) {
          field += '"';
          continue;
        }
        this.quoted = false;
      }
      if (this.quoted) {
        if (ch === 34) this.pendingQuote = true;
        else field += text[i];
        continue;
      }
      if (ch === 34) this.quoted = true;
      else if (ch === 44) {
        this.row.push(field);
        field = '';
      } else if (ch === 10) {
        this.row.push(field);
        field = '';
        this.onRow(this.row);
        this.row = [];
      } else if (ch !== 13) field += text[i];
    }
    this.field = field;
  }

  end() {
    if (this.pendingQuote) {
      this.pendingQuote = false;
      this.quoted = false;
    }
    if (this.field || this.row.length) {
      this.row.push(this.field);
      this.onRow(this.row);
    }
    this.field = '';
    this.row = [];
  }
}

export class BillFormatError extends Error {}

const NOT_RECOGNISED =
  "This doesn't look like an AWS billing export. Use a FOCUS export or a Cost and Usage Report (CUR 2.0 or legacy) from AWS Data Exports.";

async function isGzip(file: Blob) {
  const head = new Uint8Array(await file.slice(0, 2).arrayBuffer());
  return head[0] === 0x1f && head[1] === 0x8b;
}

async function isParquet(file: Blob) {
  const head = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  return head[0] === 0x50 && head[1] === 0x41 && head[2] === 0x52 && head[3] === 0x31; // "PAR1"
}

type Progress = (rows: number) => void;

async function readCsv(file: Blob, name: string, gzip: boolean, onProgress?: Progress): Promise<BillSummary> {
  let agg: BillAggregator | null = null;
  let error: Error | null = null;
  let header = true;
  const parser = new CsvStream((row) => {
    if (error) return;
    if (header) {
      header = false;
      const cols = detectColumns(row.map((h) => h.replace(/^\uFEFF/, '')));
      if (!cols) error = new BillFormatError(NOT_RECOGNISED);
      else agg = new BillAggregator(cols, name);
      return;
    }
    if (row.length === 1 && row[0] === '') return;
    agg!.addRow((i) => row[i]);
    if (onProgress && agg!.rows % 50000 === 0) onProgress(agg!.rows);
  });

  let stream: ReadableStream<Uint8Array> = file.stream();
  if (gzip) stream = stream.pipeThrough(new DecompressionStream('gzip') as unknown as TransformStream<Uint8Array, Uint8Array>);
  const reader = stream.pipeThrough(new TextDecoderStream() as unknown as TransformStream<Uint8Array, string>).getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parser.push(value);
    if (error) {
      await reader.cancel();
      break;
    }
  }
  if (!error) parser.end();
  if (error) throw error;
  if (!agg) throw new BillFormatError('That file is empty.');
  const a = agg as BillAggregator;
  if (a.rows === 0) throw new BillFormatError('No cost rows found in that file.');
  return a.summary();
}

async function readParquet(file: Blob, name: string, onProgress?: Progress): Promise<BillSummary> {
  const [{ parquetMetadataAsync, parquetSchema, parquetReadObjects, asyncBufferFromBlob }, { compressors }] = await Promise.all([
    import('hyparquet'),
    import('hyparquet-compressors'),
  ]);
  const buffer = asyncBufferFromBlob(file);
  const metadata = await parquetMetadataAsync(buffer);
  const headers = parquetSchema(metadata).children.map((c) => c.element.name);
  const cols = detectColumns(headers);
  if (!cols) throw new BillFormatError(NOT_RECOGNISED);

  const wanted = [
    cols.date, cols.billed, cols.effective, cols.list, ...cols.service, cols.accountId, cols.accountName,
    ...cols.region, cols.category, cols.tags, cols.provider, cols.currency, ...cols.tagColumns.map((t) => t.index),
  ].filter((i) => i >= 0);
  const names = [...new Set(wanted.map((i) => headers[i]))];
  const agg = new BillAggregator(cols, name);
  const total = Number(metadata.num_rows);
  const BATCH = 100_000;
  for (let start = 0; start < total; start += BATCH) {
    const rows = await parquetReadObjects({
      file: buffer,
      metadata,
      columns: names,
      compressors,
      rowStart: start,
      rowEnd: Math.min(start + BATCH, total),
    });
    for (const r of rows) agg.addRow((i) => (r as Record<string, unknown>)[headers[i]]);
    onProgress?.(agg.rows);
  }
  if (agg.rows === 0) throw new BillFormatError('No cost rows found in that file.');
  return agg.summary();
}

export async function readBillFile(file: Blob, name: string, onProgress?: Progress): Promise<BillSummary> {
  if (await isParquet(file)) return readParquet(file, name, onProgress);
  return readCsv(file, name, await isGzip(file), onProgress);
}

// Several files from one export (one per month or a split month) add up into one summary.
export async function readBillFiles(files: File[], onProgress?: Progress): Promise<BillSummary> {
  if (files.length === 1) return readBillFile(files[0], files[0].name, onProgress);
  const blob = await concatCsvFiles(files);
  if (blob) return readBillFile(blob, `${files.length} files`, onProgress);
  throw new BillFormatError('To check several files at once, they all need to be CSV or CSV.GZ. Check Parquet files one at a time.');
}

// Joins CSV (or gzipped CSV) files into one stream, keeping only the first header.
async function concatCsvFiles(files: File[]): Promise<Blob | null> {
  const parts: string[] = [];
  let firstHeader = '';
  for (const f of files) {
    if (await isParquet(f)) return null;
    let stream: ReadableStream<Uint8Array> = f.stream();
    if (await isGzip(f)) stream = stream.pipeThrough(new DecompressionStream('gzip') as unknown as TransformStream<Uint8Array, Uint8Array>);
    const text = await new Response(stream).text();
    const nl = text.indexOf('\n');
    const header = nl >= 0 ? text.slice(0, nl) : text;
    if (!firstHeader) {
      firstHeader = header;
      parts.push(text);
    } else {
      if (norm(header) !== norm(firstHeader)) throw new BillFormatError(`${f.name} has different columns from the first file, so they can't be combined.`);
      parts.push(text.slice(nl + 1));
    }
    if (!parts[parts.length - 1].endsWith('\n')) parts.push('\n');
  }
  return new Blob(parts, { type: 'text/csv' });
}
