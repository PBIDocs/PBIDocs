'use client';

import { useMemo, useRef, useState, type DragEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { ArrowDownRight, ArrowRight, ArrowUpRight, Download, RotateCcw, Upload } from 'lucide-react';
import { cn } from '@/lib/cn';
import {
  amount,
  movers as getMovers,
  monthTotal,
  readBillFiles,
  summaryCsv,
  BillFormatError,
  type BillSummary,
  type Bucket,
  type Metric,
} from '@/lib/aws-bill';

const MAX_TOTAL = 2 * 1024 * 1024 * 1024;

const FORMAT_LABEL: Record<BillSummary['format'], string> = {
  focus: 'FOCUS export',
  cur2: 'Cost and Usage Report 2.0',
  cur1: 'Cost and Usage Report (legacy)',
};

const primaryButton =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-fd-primary px-5 py-2.5 text-sm font-semibold text-fd-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60';
const secondaryButton =
  'inline-flex items-center justify-center gap-2 rounded-lg border border-fd-border px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-fd-accent disabled:opacity-60';

function monthLabel(key: string, style: 'long' | 'short' = 'long') {
  const [y, m] = key.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-US', { month: style, year: 'numeric', timeZone: 'UTC' });
}

function dayLabel(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

function useMoney(currency: string) {
  return useMemo(() => {
    const code = /^[A-Z]{3}$/.test(currency) ? currency : 'USD';
    const full = new Intl.NumberFormat('en-US', { style: 'currency', currency: code, maximumFractionDigits: 0 });
    const cents = new Intl.NumberFormat('en-US', { style: 'currency', currency: code, maximumFractionDigits: 2 });
    const compact = new Intl.NumberFormat('en-US', { style: 'currency', currency: code, notation: 'compact', maximumFractionDigits: 1 });
    return {
      full: (x: number) => (Math.abs(x) < 100 ? cents.format(x) : full.format(x)),
      compact: (x: number) => (Math.abs(x) < 1000 ? cents.format(x) : compact.format(x)),
    };
  }, [currency]);
}

const pct = (x: number) => `${(x * 100).toFixed(Math.abs(x) < 0.1 ? 1 : 0)}%`;

export function AwsBillCheck() {
  const fileInput = useRef<HTMLInputElement>(null);
  const reportRef = useRef<HTMLElement>(null);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ text: string; error?: boolean } | null>(null);
  const [summary, setSummary] = useState<BillSummary | null>(null);

  async function handleFiles(files: File[]) {
    if (files.length === 0) return;
    const size = files.reduce((n, f) => n + f.size, 0);
    if (size > MAX_TOTAL) {
      setMsg({ text: 'That is over 2 GB. Check one month at a time.', error: true });
      return;
    }
    setBusy(true);
    setMsg({ text: files.length === 1 ? `Reading ${files[0].name}…` : `Reading ${files.length} files…` });
    try {
      const s = await readBillFiles(files, (rows) => setMsg({ text: `Reading… ${rows.toLocaleString('en-US')} rows so far` }));
      setSummary(s);
      setMsg(null);
      requestAnimationFrame(() =>
        reportRef.current?.scrollIntoView({
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        }),
      );
    } catch (err) {
      console.error(err);
      setMsg({
        text:
          err instanceof BillFormatError
            ? err.message
            : "Couldn't read that file. Use a FOCUS or Cost and Usage Report export from AWS, as .csv, .csv.gz or .parquet.",
        error: true,
      });
    } finally {
      setBusy(false);
    }
  }

  async function loadSample() {
    setMsg({ text: 'Loading the sample bill…' });
    try {
      const res = await fetch('/samples/aws-focus-sample.csv');
      if (!res.ok) throw new Error();
      await handleFiles([new File([await res.blob()], 'Sample company (made-up data).csv')]);
    } catch {
      setMsg({ text: "Couldn't load the sample. Try again.", error: true });
    }
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setOver(false);
    void handleFiles([...e.dataTransfer.files]);
  }

  function checkAnother() {
    window.scrollTo({ top: 0 });
    if (fileInput.current) {
      fileInput.current.value = '';
      fileInput.current.click();
    }
  }

  return (
    <div>
      <label
        htmlFor="bill-file"
        onDragEnter={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors',
          over ? 'border-fd-primary bg-fd-primary/5' : 'border-fd-border hover:border-fd-primary/50 hover:bg-fd-accent/40',
        )}
      >
        <Upload className="size-8 text-fd-primary" aria-hidden />
        <span className="text-base font-semibold">Drop your AWS billing export here, or click to choose</span>
        <span className="max-w-lg text-sm text-fd-muted-foreground">
          FOCUS or Cost and Usage Report (CUR 2.0 or legacy), as .csv, .csv.gz or .parquet. You can select several
          CSV files from the same export at once. Read in your browser: nothing is uploaded.
        </span>
        <input
          ref={fileInput}
          id="bill-file"
          type="file"
          multiple
          accept=".csv,.gz,.parquet,text/csv,application/gzip"
          className="sr-only"
          disabled={busy}
          onChange={(e) => void handleFiles([...(e.target.files ?? [])])}
        />
      </label>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" onClick={loadSample} disabled={busy} className={secondaryButton}>
          Try it with sample data
        </button>
        {msg && (
          <p className={cn('text-sm', msg.error ? 'text-red-500' : 'text-fd-muted-foreground')} role={msg.error ? 'alert' : 'status'}>
            {msg.text}
          </p>
        )}
      </div>

      {summary && (
        <section ref={reportRef} className="mt-12 scroll-mt-24">
          <Report key={`${summary.fileName}-${summary.rows}`} s={summary} />
          <div className="mt-10 flex flex-wrap gap-3">
            <button type="button" onClick={checkAnother} className={secondaryButton}>
              <RotateCcw className="size-4" aria-hidden />
              Check another file
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

function Card({ title, children, className }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn('rounded-xl border border-fd-border p-5', className)}>
      {title && <h3 className="mb-4 text-sm font-semibold">{title}</h3>}
      {children}
    </div>
  );
}

function Kpi({ label, value, note, tone }: { label: string; value: string; note?: ReactNode; tone?: 'up' | 'down' }) {
  return (
    <div className="rounded-xl border border-fd-border p-4">
      <p className="text-xs text-fd-muted-foreground">{label}</p>
      <p
        className={cn(
          'mt-1 text-2xl font-bold tracking-tight tabular-nums',
          tone === 'up' && 'text-red-600 dark:text-red-400',
          tone === 'down' && 'text-emerald-600 dark:text-emerald-400',
        )}
      >
        {value}
      </p>
      {note && <p className="mt-1 text-xs text-fd-muted-foreground">{note}</p>}
    </div>
  );
}

function BarTable({
  rows,
  metric,
  money,
  total,
  limit = 10,
  extra,
}: {
  rows: Bucket[];
  metric: Metric;
  money: ReturnType<typeof useMoney>;
  total: number;
  limit?: number;
  extra?: Bucket;
}) {
  const shown = rows.slice(0, limit);
  const rest = rows.slice(limit);
  const restSum = rest.reduce((n, b) => n + amount(b, metric), 0);
  const list = [...shown.map((b) => ({ key: b.key, v: amount(b, metric) }))];
  if (extra) list.push({ key: extra.key, v: amount(extra, metric) });
  if (rest.length) list.push({ key: `${rest.length} more`, v: restSum });
  const max = Math.max(...list.map((r) => Math.abs(r.v)), 1e-9);
  return (
    <ul className="flex flex-col gap-2.5">
      {list.map((r) => (
        <li key={r.key} className="text-sm">
          <div className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 truncate" title={r.key}>
              {r.key}
            </span>
            <span className="shrink-0 tabular-nums">
              {money.full(r.v)}
              <span className="ml-2 inline-block w-12 text-right text-xs text-fd-muted-foreground">
                {total ? pct(r.v / total) : ''}
              </span>
            </span>
          </div>
          <div className="mt-1 h-1.5 rounded-full bg-fd-accent">
            <div
              className={cn('h-1.5 rounded-full', r.v < 0 ? 'bg-emerald-500/70' : 'bg-fd-primary/80')}
              style={{ width: `${Math.max((Math.abs(r.v) / max) * 100, 0.5)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

function Report({ s }: { s: BillSummary }) {
  const [metric, setMetric] = useState<Metric>(s.hasEffective ? 'effective' : 'billed');
  const defaultTag = s.tags.find((t) => /^(team|owner|cost.?cent(er|re)|project|application|business.?unit)$/i.test(t.key))?.key ?? s.tags[0]?.key ?? '';
  const [tagKey, setTagKey] = useState(defaultTag);
  const money = useMoney(s.currency);

  const total = amount(s.total, metric);
  const { movers, latest, previous } = getMovers(s, metric);
  const lastMonth = s.months[s.months.length - 1];
  const prevMonth = s.months[s.months.length - 2];
  const change =
    lastMonth && prevMonth && monthTotal(prevMonth, metric, true)
      ? monthTotal(lastMonth, metric, true) / monthTotal(prevMonth, metric, true) - 1
      : null;
  const credits = s.categories.filter((c) => /credit|refund|discount/i.test(c.key)).reduce((n, c) => n + amount(c, metric), 0);
  const tag = s.tags.find((t) => t.key === tagKey);
  // Untagged share is measured on charges only, so untagged credits can't make it negative
  const mi = metric === 'billed' ? 0 : 1;
  const charges = s.charges[mi];
  const untagged = tag ? Math.max(charges - tag.taggedCharges[mi], 0) : charges;
  const untaggedShare = charges > 0 ? untagged / charges : 0;
  const savings = s.hasList ? s.total.list - s.total.effective : 0;
  const billedVsEffective = s.hasEffective && Math.abs(s.total.billed - s.total.effective) > Math.max(1, Math.abs(s.total.billed) * 0.001);

  const dayMax = Math.max(...s.days.map((d) => amount(d, metric)), 1e-9);
  const monthMax = Math.max(...s.months.map((m) => Math.abs(monthTotal(m, metric))), 1e-9);
  const providers = s.providers.length ? s.providers.join(', ') : 'Unknown provider';
  const csv = useMemo(() => summaryCsv(s), [s]);

  function downloadCsv() {
    if (!csv) return;
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aws-costs-daily-summary.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Your bill, {dayLabel(s.firstDate)} to {dayLabel(s.lastDate)}, {s.lastDate.slice(0, 4)}</h2>
          <p className="mt-1 text-sm text-fd-muted-foreground">
            {FORMAT_LABEL[s.format]} · {providers} · {s.rows.toLocaleString('en-US')} rows · {s.currency}
            {s.skipped > 0 && ` · ${s.skipped.toLocaleString('en-US')} rows without a date skipped`}
          </p>
        </div>
        {s.hasEffective && (
          <div className="inline-flex rounded-lg border border-fd-border p-0.5 text-sm" role="group" aria-label="Cost to show">
            {(['effective', 'billed'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMetric(m)}
                aria-pressed={metric === m}
                className={cn(
                  'rounded-md px-3 py-1.5 font-medium transition-colors',
                  metric === m ? 'bg-fd-primary text-fd-primary-foreground' : 'text-fd-muted-foreground hover:text-fd-foreground',
                )}
              >
                {m === 'effective' ? 'Effective cost' : 'Billed cost'}
              </button>
            ))}
          </div>
        )}
      </div>

      {s.providers.length > 1 && (
        <p className="rounded-lg border border-amber-500/40 bg-amber-500/5 p-3 text-sm">
          This file has costs from {s.providers.length} providers ({providers}). The totals below include all of them.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label={`Total, ${s.months.length} month${s.months.length === 1 ? '' : 's'}`} value={money.compact(total)} note={s.hasEffective ? (metric === 'effective' ? 'Effective cost' : 'Billed cost: matches invoices') : 'Unblended cost'} />
        {lastMonth && (
          <Kpi
            label={lastMonth.partial ? `${monthLabel(lastMonth.key, 'short')}, run-rate` : monthLabel(lastMonth.key)}
            value={money.compact(monthTotal(lastMonth, metric, true))}
            note={lastMonth.partial ? `${money.compact(amount(lastMonth, metric))} in ${lastMonth.days} days so far` : 'Full month'}
          />
        )}
        {change !== null ? (
          <Kpi
            label={`vs ${monthLabel(prevMonth.key, 'short')}`}
            value={`${change >= 0 ? '+' : ''}${pct(change)}`}
            tone={change > 0.005 ? 'up' : change < -0.005 ? 'down' : undefined}
            note={lastMonth.partial || prevMonth.partial ? 'Compared at full-month run-rate' : 'Month on month'}
          />
        ) : (
          <Kpi label="Credits" value={money.compact(credits)} note="Credits and refunds in this file" />
        )}
        {tag ? (
          <Kpi
            label={`No "${tag.key}" tag`}
            value={pct(untaggedShare)}
            note={`${money.compact(untagged)} of charges with no owner`}
            tone={untaggedShare > 0.1 ? 'up' : undefined}
          />
        ) : (
          <Kpi label="Tags" value="None found" note="No cost can be assigned to teams" tone="up" />
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Card title="Daily cost">
          <div className="flex h-40 items-end gap-px" role="img" aria-label="Daily cost bar chart">
            {s.days.map((d) => {
              const v = amount(d, metric);
              return (
                <div
                  key={d.key}
                  title={`${dayLabel(d.key)}: ${money.full(v)}`}
                  className="min-w-px flex-1 rounded-t-sm bg-fd-primary/70 hover:bg-fd-primary"
                  style={{ height: `${Math.max((Math.max(v, 0) / dayMax) * 100, 0.5)}%` }}
                />
              );
            })}
          </div>
          <div className="mt-2 flex justify-between text-xs text-fd-muted-foreground">
            <span>{dayLabel(s.firstDate)}</span>
            <span>{dayLabel(s.lastDate)}</span>
          </div>
        </Card>
        <Card title="By month">
          <ul className="flex flex-col gap-3">
            {s.months.map((m) => {
              const v = monthTotal(m, metric);
              return (
                <li key={m.key} className="text-sm">
                  <div className="flex justify-between gap-2">
                    <span>
                      {monthLabel(m.key, 'short')}
                      {m.partial && <span className="text-xs text-fd-muted-foreground"> · {m.days} of {m.daysInMonth} days</span>}
                    </span>
                    <span className="tabular-nums">{money.full(v)}</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-fd-accent">
                    <div className="h-1.5 rounded-full bg-fd-primary/80" style={{ width: `${(Math.abs(v) / monthMax) * 100}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      {latest && previous && movers.length > 0 && (
        <Card title={`What changed: ${monthLabel(latest.key, 'short')} vs ${monthLabel(previous.key, 'short')}`}>
          <p className="-mt-2 mb-4 text-xs text-fd-muted-foreground">
            Biggest changes by service and account
            {(latest.partial || previous.partial) && ', with part-months scaled to a full-month run-rate'}.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[32rem] text-sm">
              <thead>
                <tr className="border-b border-fd-border text-left text-xs text-fd-muted-foreground">
                  <th className="py-2 pr-3 font-medium">What</th>
                  <th className="py-2 pr-3 text-right font-medium">{monthLabel(previous.key, 'short')}</th>
                  <th className="py-2 pr-3 text-right font-medium">{monthLabel(latest.key, 'short')}</th>
                  <th className="py-2 text-right font-medium">Change</th>
                </tr>
              </thead>
              <tbody>
                {movers.map((m) => (
                  <tr key={`${m.kind}-${m.key}`} className="border-b border-fd-border/60 last:border-0">
                    <td className="py-2 pr-3">
                      <span className="mr-2 rounded border border-fd-border px-1.5 py-0.5 text-[0.65rem] uppercase tracking-wide text-fd-muted-foreground">
                        {m.kind}
                      </span>
                      {m.key}
                    </td>
                    <td className="py-2 pr-3 text-right tabular-nums">{money.full(m.previous)}</td>
                    <td className="py-2 pr-3 text-right tabular-nums">{money.full(m.latest)}</td>
                    <td
                      className={cn(
                        'py-2 text-right font-medium tabular-nums',
                        m.change > 0 ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400',
                      )}
                    >
                      <span className="inline-flex items-center gap-1">
                        {m.change > 0 ? <ArrowUpRight className="size-3.5" aria-hidden /> : <ArrowDownRight className="size-3.5" aria-hidden />}
                        {m.change > 0 ? '+' : ''}
                        {money.full(m.change)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="By service">
          <BarTable rows={s.services} metric={metric} money={money} total={total} />
        </Card>
        <Card title="By account">
          <BarTable rows={s.accounts} metric={metric} money={money} total={total} />
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="By tag">
          {s.tags.length === 0 ? (
            <p className="text-sm text-fd-muted-foreground">
              No tags in this file. Without tags (or cost allocation tags turned on in AWS Billing), there is no way to
              say which team or product spent what.
            </p>
          ) : (
            <>
              <label className="mb-4 flex items-center gap-2 text-sm">
                <span className="text-fd-muted-foreground">Tag</span>
                <select
                  value={tagKey}
                  onChange={(e) => setTagKey(e.target.value)}
                  className="rounded-md border border-fd-border bg-fd-background px-2 py-1 text-sm"
                >
                  {s.tags.map((t) => (
                    <option key={t.key} value={t.key}>
                      {t.key}
                    </option>
                  ))}
                </select>
              </label>
              {tag && (
                <BarTable
                  rows={tag.values}
                  metric={metric}
                  money={money}
                  total={total}
                  limit={8}
                  extra={{
                    key: '(no tag)',
                    billed: s.total.billed - tag.tagged[0],
                    effective: s.total.effective - tag.tagged[1],
                    list: 0,
                  }}
                />
              )}
            </>
          )}
        </Card>
        <Card title="By region">
          <BarTable rows={s.regions} metric={metric} money={money} total={total} limit={8} />
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="By charge type">
          <BarTable rows={s.categories} metric={metric} money={money} total={total} limit={8} />
          {credits < 0 && (
            <p className="mt-4 text-xs text-fd-muted-foreground">
              Credits of {money.full(credits)} lower this period&apos;s total. When they run out, the bill goes up by
              that much with no change in usage.
            </p>
          )}
        </Card>
        <Card title="Worth knowing">
          <ul className="flex list-disc flex-col gap-3 pl-4 text-sm text-fd-muted-foreground">
            {billedVsEffective && (
              <li>
                <strong className="text-fd-foreground">Billed and effective cost differ</strong> by{' '}
                {money.full(s.total.billed - s.total.effective)}. Billed cost is what the invoice says; effective cost
                spreads Savings Plans and Reserved Instances over the usage they cover. Use billed to match finance, and
                effective to see what each team really cost.
              </li>
            )}
            {s.hasEffective && !billedVsEffective && (
              <li>
                <strong className="text-fd-foreground">Billed and effective totals match</strong> for this period, but
                they can still differ by service and account: switch between them above to see where commitments are
                charged and where they&apos;re used.
              </li>
            )}
            {savings > 1 && (
              <li>
                <strong className="text-fd-foreground">Discounts saved {money.full(savings)}</strong> against list
                prices ({pct(savings / s.total.list)}), from Savings Plans, Reserved Instances and negotiated rates.
              </li>
            )}
            {s.format !== 'focus' && (
              <li>
                <strong className="text-fd-foreground">This is a Cost and Usage Report.</strong> Costs shown are
                unblended. A FOCUS export also gives effective cost, with commitments spread fairly.
              </li>
            )}
            {lastMonth?.partial && (
              <li>
                <strong className="text-fd-foreground">{monthLabel(lastMonth.key)} isn&apos;t finished.</strong> AWS keeps
                updating the export until the invoice is final, so expect this month&apos;s figures to change.
              </li>
            )}
            <li>
              These figures come straight from your file, so they show what you spent, not what you could save.
            </li>
          </ul>
        </Card>
      </div>

      <div className="grid gap-6 rounded-2xl border-2 border-fd-primary p-6 sm:grid-cols-[1fr_auto] sm:items-center sm:p-8">
        <div>
          <h3 className="text-xl font-bold tracking-tight">Want this in Power BI, refreshing every day?</h3>
          <p className="mt-2 text-sm text-fd-muted-foreground">
            We&apos;re building a ready-made Power BI model for AWS costs: these views and more, from your FOCUS export,
            with tags, dates and Savings Plans handled. Pre-order at the early-bird price, or{' '}
            <Link href="/blog/aws-costs-in-power-bi" className="text-fd-primary hover:underline">
              build your own with our guide
            </Link>
            .
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:w-56">
          <Link href="/aws-costs?utm_source=pbidocs&utm_medium=tool&utm_content=aws-bill-check" className={primaryButton}>
            See the template
            <ArrowRight className="size-4" aria-hidden />
          </Link>
          {csv && (
            <button type="button" onClick={downloadCsv} className={secondaryButton}>
              <Download className="size-4" aria-hidden />
              Daily summary CSV
            </button>
          )}
        </div>
      </div>
      {csv && (
        <p className="-mt-3 text-xs text-fd-muted-foreground">
          The daily summary CSV has one row per day, account, service, region and charge type: small enough to load
          straight into Power BI with Get data &gt; Text/CSV.
        </p>
      )}
    </div>
  );
}
