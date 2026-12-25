'use client';

import { useRef, useState, type DragEvent, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Copy, Download, Loader2, RotateCcw, Upload } from 'lucide-react';
import { cn } from '@/lib/cn';
import { REVIEW_TURNAROUND, reviewPriceLabel } from '@/lib/model-review';
import { buildModelContext } from '@/lib/model-context';
import { ModelChat } from '@/components/tools/model-chat';
import { analyzeVpax, fmtBytes, fmtInt, type Finding, type HealthReport, type Severity } from '@/lib/health-check-rules';

// The AI review runs on the askstack Worker (it holds the API key, the 5-a-day
// limit and the signup list). Everything else on this page runs in the browser.
const API = 'https://askstack-api.kerndave.workers.dev';
const MAX_MEASURES = 120;
const MAX_FILE = 150 * 1024 * 1024;

interface AiResult {
  summary: string;
  priorities: string[];
  measures: { name: string; description: string }[];
  truncated?: boolean;
}

const SEVERITY: Record<Severity, { label: string; border: string; chip: string }> = {
  high: { label: 'High', border: 'border-l-red-500', chip: 'bg-red-500/10 text-red-600 dark:text-red-400' },
  medium: { label: 'Medium', border: 'border-l-amber-500', chip: 'bg-amber-500/10 text-amber-700 dark:text-amber-400' },
  low: { label: 'Low', border: 'border-l-fd-primary', chip: 'bg-fd-primary/10 text-fd-primary' },
};

const inputClass =
  'w-full rounded-lg border border-fd-border bg-fd-background px-4 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-fd-ring disabled:opacity-60';
const primaryButton =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-fd-primary px-5 py-2.5 text-sm font-semibold text-fd-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60';
const secondaryButton =
  'inline-flex items-center justify-center gap-2 rounded-lg border border-fd-border px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-fd-accent disabled:opacity-60';

function parseJson(s: string) {
  return JSON.parse(s.replace(/^﻿/, ''));
}

async function readVpax(file: File): Promise<HealthReport> {
  const { default: JSZip } = await import('jszip');
  const zip = await JSZip.loadAsync(file);
  const part = (name: string) => Object.values(zip.files).find((f) => f.name.toLowerCase().endsWith(name.toLowerCase()));
  const viewPart = part('DaxVpaView.json');
  if (!viewPart) throw new Error("This .vpax doesn't contain DaxVpaView.json. Re-export it with a recent version of DAX Studio.");
  const view = parseJson(await viewPart.async('string'));
  const bimPart = part('Model.bim');
  let bim = null;
  if (bimPart) {
    try {
      bim = parseJson(await bimPart.async('string'));
    } catch {
      // Model.bim is optional: the checks that use it are skipped
    }
  }
  const report = analyzeVpax(view, bim);
  report.context = buildModelContext(view);
  report.fileName = file.name.replace(/\.vpax$/i, '');
  if (!report.modelName) report.modelName = report.fileName;
  return report;
}

export function ModelHealthCheck() {
  const fileInput = useRef<HTMLInputElement>(null);
  const reportRef = useRef<HTMLElement>(null);
  const [over, setOver] = useState(false);
  const [msg, setMsg] = useState<{ text: string; error?: boolean } | null>(null);
  const [report, setReport] = useState<HealthReport | null>(null);
  const [ai, setAi] = useState<AiResult | null>(null);

  async function handleFile(file: File) {
    if (!/\.vpax$/i.test(file.name)) {
      setMsg({ text: "That isn't a .vpax file. Export one from DAX Studio: Advanced → Export Metrics.", error: true });
      return;
    }
    if (file.size > MAX_FILE) {
      setMsg({ text: 'That file is over 150 MB. Email contact@pbidocs.com about large models.', error: true });
      return;
    }
    setMsg({ text: `Reading ${file.name}…` });
    try {
      const r = await readVpax(file);
      setReport(r);
      setAi(null);
      setMsg(null);
      requestAnimationFrame(() =>
        reportRef.current?.scrollIntoView({
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        }),
      );
    } catch (err) {
      console.error(err);
      const m = err instanceof Error ? err.message : '';
      setMsg({
        text: m && !/JSON|zip/i.test(m) ? m : "Couldn't read that file. Make sure it's a .vpax exported from DAX Studio.",
        error: true,
      });
    }
  }

  async function loadSample() {
    setMsg({ text: 'Loading the sample model…' });
    try {
      const res = await fetch('/samples/contoso-sample.vpax');
      if (!res.ok) throw new Error();
      await handleFile(new File([await res.blob()], 'Contoso (sample).vpax'));
    } catch {
      setMsg({ text: "Couldn't load the sample. Try again.", error: true });
    }
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setOver(false);
    const f = e.dataTransfer.files[0];
    if (f) void handleFile(f);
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
        htmlFor="vpax-file"
        onDragEnter={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setOver(false);
        }}
        onDrop={onDrop}
        className={cn(
          'flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors',
          over ? 'border-fd-primary bg-fd-primary/5' : 'border-fd-border hover:border-fd-primary/60 hover:bg-fd-accent/40',
        )}
      >
        <Upload className="size-9 text-fd-primary" aria-hidden />
        <strong className="text-lg">Drop your .vpax file here</strong>
        <span className="text-sm text-fd-muted-foreground">or click to choose it</span>
        <input
          ref={fileInput}
          id="vpax-file"
          type="file"
          accept=".vpax"
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleFile(f);
          }}
        />
      </label>
      <div className="mt-4 flex justify-center">
        <button type="button" onClick={loadSample} className={secondaryButton}>
          Try a sample model
        </button>
      </div>
      <p
        role="status"
        aria-live="polite"
        className={cn('mt-3 min-h-6 text-center text-sm', msg?.error ? 'text-red-500' : 'text-fd-muted-foreground')}
      >
        {msg?.text}
      </p>

      {!report && <HowTo />}

      <section ref={reportRef} aria-live="polite" className="scroll-mt-24">
        {report && (
          <Report
            key={report.fileName}
            report={report}
            ai={ai}
            onAi={setAi}
            onAgain={checkAnother}
          />
        )}
      </section>
    </div>
  );
}

function HowTo() {
  const steps = [
    {
      n: '01',
      title: 'Open DAX Studio',
      body: (
        <>
          Free from{' '}
          <a href="https://daxstudio.org" target="_blank" rel="noopener" className="text-fd-primary hover:underline">
            daxstudio.org
          </a>
          . Connect it to your report open in Power BI Desktop, or to a published semantic model.
        </>
      ),
    },
    {
      n: '02',
      title: 'Export a .vpax',
      body: (
        <>
          On the Advanced tab, choose <strong className="text-fd-foreground">Export Metrics</strong>. It saves sizes,
          relationships and formulas. No table rows.
        </>
      ),
    },
    {
      n: '03',
      title: 'Drop it above',
      body: 'You get a scored report right away. Add your email to get an AI summary and plain-English descriptions of every measure.',
    },
  ];
  return (
    <div className="mt-10 grid gap-4 sm:grid-cols-3">
      {steps.map((s) => (
        <div key={s.n} className="rounded-xl border border-fd-border p-5">
          <p className="mb-2 font-mono text-xs font-semibold text-fd-primary">
            {s.n} · {s.title}
          </p>
          <p className="text-sm text-fd-muted-foreground">{s.body}</p>
        </div>
      ))}
    </div>
  );
}

function Report({
  report: r,
  ai,
  onAi,
  onAgain,
}: {
  report: HealthReport;
  ai: AiResult | null;
  onAi: (a: AiResult) => void;
  onAgain: () => void;
}) {
  const s = r.stats;
  const color = r.score >= 75 ? 'text-emerald-500' : r.score >= 50 ? 'text-amber-500' : 'text-red-500';
  const circ = 2 * Math.PI * 42;
  const tiles: [string, string, boolean?][] = [
    ['Model size', fmtBytes(s.totalSize)],
    ['Tables', fmtInt(s.tables)],
    ['Columns', fmtInt(s.columns)],
    ['Measures', fmtInt(s.measures)],
    ['Relationships', fmtInt(s.relationships)],
    s.possibleSaving > 0 ? ['Possible saving', 'up to ' + fmtBytes(s.possibleSaving), true] : ['Rows', fmtInt(s.rows)],
  ];

  return (
    <div className="pt-10">
      <div className="grid items-center gap-6 rounded-2xl border border-fd-border bg-fd-card p-6 sm:grid-cols-[auto_1fr] sm:gap-8">
        <div
          className="relative mx-auto size-36"
          role="img"
          aria-label={`Health score ${r.score} out of 100, grade ${r.grade}`}
        >
          <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
            <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="9" className="text-fd-border" />
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke="currentColor"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={`${(circ * r.score) / 100} ${circ}`}
              className={color}
            />
          </svg>
          <div className="absolute inset-0 grid place-items-center text-center">
            <div>
              <b className="block text-4xl font-bold leading-none">{r.score}</b>
              <span className="text-xs text-fd-muted-foreground">Grade {r.grade}</span>
            </div>
          </div>
        </div>
        <div className="min-w-0">
          <p className="mb-3 break-words text-sm font-semibold text-fd-muted-foreground">{r.modelName}</p>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {tiles.map(([label, value, save]) => (
              <div key={label} className="min-w-0 rounded-lg border border-fd-border bg-fd-background px-3.5 py-3">
                <span className="block text-xs text-fd-muted-foreground">{label}</span>
                <b className={cn('text-lg font-bold', save && 'text-emerald-600 dark:text-emerald-400')}>{value}</b>
              </div>
            ))}
          </div>
        </div>
      </div>

      <h2 className="mt-10 text-2xl font-bold tracking-tight">
        {r.findings.length
          ? `${r.findings.length} thing${r.findings.length === 1 ? '' : 's'} to fix`
          : 'Nothing major to fix'}
      </h2>
      <div className="mt-5 grid gap-3">
        {r.findings.length ? (
          r.findings.map((f) => <FindingCard key={f.id} f={f} />)
        ) : (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-sm">
            No problems found by the automated checks. Nice work. The AI review below can still document your measures.
          </div>
        )}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Bars
          title="Largest tables"
          rows={r.topTables.map((t) => ({ name: t.name, size: t.size, pct: t.pct, extra: fmtInt(t.rows) + ' rows' }))}
        />
        <Bars
          title="Largest columns"
          rows={r.topColumns.map((c) => ({
            name: c.name,
            size: c.size,
            pct: c.pct,
            extra: fmtInt(c.cardinality) + ' distinct',
          }))}
        />
      </div>

      <ModelChat report={r} />

      <AiReview report={r} ai={ai} onAi={onAi} />

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => downloadMarkdown(r, ai)} className={secondaryButton}>
          <Download className="size-4" aria-hidden />
          Download report (.md)
        </button>
        <CopySummaryButton text={buildSummary(r)} />
        <button type="button" onClick={onAgain} className={secondaryButton}>
          <RotateCcw className="size-4" aria-hidden />
          Check another model
        </button>
      </div>

      <div className="mt-8 rounded-2xl border-2 border-fd-primary p-8 text-center">
        <h2 className="text-2xl font-bold tracking-tight">
          {r.findings.length ? 'Want an expert to go through these with you?' : 'Want a second pair of eyes anyway?'}
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-fd-muted-foreground">
          A Power BI developer reviews your model, works out which problems really affect your numbers, and sends the
          exact DAX and Power Query changes in priority order, followed by a 30-minute call or Q&amp;A by email. Report within{' '}
          {REVIEW_TURNAROUND}. {reviewPriceLabel}.
        </p>
        <Link
          href="/model-review?utm_source=pbidocs&utm_medium=health-check"
          className={cn(primaryButton, 'mt-5')}
        >
          See the model review
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </div>
  );
}

function FindingCard({ f }: { f: Finding }) {
  const sev = SEVERITY[f.severity];
  return (
    <article className={cn('min-w-0 rounded-xl border border-l-4 border-fd-border p-5', sev.border)}>
      <div className="mb-2 flex flex-wrap gap-2">
        <span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', sev.chip)}>{sev.label}</span>
        <span className="rounded-full bg-fd-secondary px-2 py-0.5 text-xs font-medium text-fd-muted-foreground">
          {f.area}
        </span>
      </div>
      <h3 className="font-semibold">{f.title}</h3>
      <p className="mt-1.5 text-sm text-fd-muted-foreground">{f.detail}</p>
      <p className="mt-2 text-sm">
        <b className="text-emerald-600 dark:text-emerald-400">Fix:</b> {f.fix}
      </p>
      {f.list && (
        <ul className="mt-2 list-disc pl-5 font-mono text-xs leading-relaxed text-fd-muted-foreground">
          {f.list.map((x) => (
            <li key={x} className="break-words">
              {x}
            </li>
          ))}
        </ul>
      )}
      {f.learn && (
        <Link
          href={f.learn}
          target="_blank"
          className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-fd-primary hover:underline"
        >
          Why this matters and how to fix it
          <ArrowRight className="size-3.5" aria-hidden />
          <span className="sr-only">(opens in a new tab)</span>
        </Link>
      )}
    </article>
  );
}

function Bars({ title, rows }: { title: string; rows: { name: string; size: number; pct: number; extra: string }[] }) {
  return (
    <div className="min-w-0 rounded-xl border border-fd-border p-5">
      <h3 className="mb-4 font-semibold">{title}</h3>
      {rows.map((row) => (
        <div key={row.name} className="mb-2.5 grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 text-sm">
          <span className="truncate" title={row.name}>
            {row.name}
          </span>
          <span className="text-fd-muted-foreground tabular-nums">
            {fmtBytes(row.size)} · {row.extra}
          </span>
          <div className="col-span-2 h-2 overflow-hidden rounded-full bg-fd-secondary">
            <span
              className="block h-full rounded-full bg-fd-primary"
              style={{ width: `${Math.max(1, Math.min(100, row.pct)).toFixed(1)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function AiReview({ report: r, ai, onAi }: { report: HealthReport; ai: AiResult | null; onAi: (a: AiResult) => void }) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Enter a valid email address.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const res = await fetch(API + '/healthcheck', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          email: trimmed,
          role,
          source: 'pbidocs',
          modelName: r.modelName,
          stats: { ...r.stats, sizeText: fmtBytes(r.stats.totalSize), possibleSavingText: fmtBytes(r.stats.possibleSaving) },
          findings: r.findings.map((f) => ({ severity: f.severity, title: f.title })),
          measures: r.measures.slice(0, MAX_MEASURES).map((m) => ({
            table: m.table,
            name: m.name,
            expression: m.expression.slice(0, 800),
            folder: m.folder,
          })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'The AI review failed. Try again in a moment.');
      onAi(data as AiResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The AI review failed. Try again in a moment.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div id="ai" className="mt-6 rounded-2xl border-2 border-fd-primary/40 bg-fd-primary/5 p-6 sm:p-8">
      <h2 className="text-2xl font-bold tracking-tight">AI review and measure documentation</h2>
      <p className="mt-2 text-fd-muted-foreground">
        A plain-English summary for your BI lead, the three fixes worth doing first, and a description for each of your{' '}
        {fmtInt(r.measures.length)} measures{r.measures.length > MAX_MEASURES ? ` (the first ${MAX_MEASURES})` : ''},
        ready to paste into Power BI.
      </p>

      {ai ? (
        <AiOutput report={r} ai={ai} />
      ) : (
        <>
          <form onSubmit={submit} noValidate className="mt-5 flex max-w-2xl flex-col gap-2.5 sm:flex-row">
            <label htmlFor="ai-email" className="sr-only">
              Work email
            </label>
            <input
              id="ai-email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={busy}
              className={cn(inputClass, 'sm:flex-[2]')}
            />
            <label htmlFor="ai-role" className="sr-only">
              Your role
            </label>
            <select
              id="ai-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              disabled={busy}
              className={cn(inputClass, 'sm:flex-1')}
            >
              <option value="">Role (optional)</option>
              <option value="bi-dev">BI developer</option>
              <option value="analyst">Data analyst</option>
              <option value="consultant">Consultant / freelancer</option>
              <option value="lead">BI lead / manager</option>
              <option value="other">Other</option>
            </select>
            <button type="submit" disabled={busy} className={cn(primaryButton, 'shrink-0')}>
              {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
              Run AI review
            </button>
          </form>
          <p className="mt-2.5 text-xs text-fd-muted-foreground">
            This sends your measure names and formulas plus the findings above to our AI service (askstack, powered by
            Claude). Never table rows. We may also email you about our expert model review; unsubscribe any time. 5 AI
            reviews a day.
          </p>
          <p role="status" className={cn('mt-3 text-sm', error ? 'text-red-500' : 'text-fd-muted-foreground')}>
            {error ||
              (busy &&
                `Reviewing ${fmtInt(Math.min(r.measures.length, MAX_MEASURES))} measures. This takes about 20–40 seconds…`)}
          </p>
        </>
      )}
    </div>
  );
}

function AiOutput({ report: r, ai }: { report: HealthReport; ai: AiResult }) {
  return (
    <div className="mt-5">
      <p className="text-base">{ai.summary}</p>
      {ai.priorities.length > 0 && (
        <>
          <h3 className="mt-5 font-semibold">Do these first</h3>
          <ol className="mt-2 list-decimal space-y-1.5 pl-6">
            {ai.priorities.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ol>
        </>
      )}
      {ai.measures.length > 0 && (
        <>
          <h3 className="mt-6 font-semibold">Measure descriptions</h3>
          <div className="mt-2 divide-y divide-fd-border rounded-xl border border-fd-border bg-fd-background">
            {ai.measures.map((m, i) => {
              const src = r.measures.find((x) => x.name === m.name) || r.measures[i];
              return (
                <div key={`${m.name}-${i}`} className="grid gap-1 p-3 text-sm sm:grid-cols-[34%_1fr] sm:gap-4">
                  <code className="break-words font-mono text-xs text-fd-muted-foreground">
                    {src?.table ? `${src.table}[${m.name}]` : `[${m.name}]`}
                  </code>
                  <div className="flex items-start justify-between gap-3">
                    <span>{m.description}</span>
                    <CopyButton text={m.description} />
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
      {ai.truncated && (
        <p className="mt-3 text-xs text-fd-muted-foreground">Only the first {MAX_MEASURES} measures were documented.</p>
      )}
      <p className="mt-3 text-xs text-fd-muted-foreground">
        AI-written. Check each description before you paste it into Power BI.
      </p>
    </div>
  );
}

// Clipboard API first; if the browser blocks it, fall back to a hidden textarea + execCommand.
function copyFallback(text: string) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  const ok = document.execCommand('copy');
  ta.remove();
  return ok;
}

function CopySummaryButton({ text }: { text: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setState('copied');
        } catch {
          setState(copyFallback(text) ? 'copied' : 'failed');
        }
        setTimeout(() => setState('idle'), 2000);
      }}
      className={secondaryButton}
      title="Copies a short Markdown summary for a pull request, Slack, or email"
    >
      {state === 'copied' ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
      {state === 'copied' ? 'Copied' : state === 'failed' ? 'Copy failed' : 'Copy summary (Markdown)'}
    </button>
  );
}

function CopyButton({ text }: { text: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setState('copied');
        } catch {
          setState('failed');
        }
        setTimeout(() => setState('idle'), 1500);
      }}
      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-fd-border px-2 py-0.5 text-xs text-fd-muted-foreground hover:text-fd-foreground"
    >
      {state === 'copied' ? <Check className="size-3" aria-hidden /> : <Copy className="size-3" aria-hidden />}
      {state === 'copied' ? 'Copied' : state === 'failed' ? 'Copy failed' : 'Copy'}
    </button>
  );
}

function buildMarkdown(r: HealthReport, ai: AiResult | null) {
  const s = r.stats;
  const L: string[] = [];
  L.push(
    `# Power BI model health check: ${r.modelName}`,
    '',
    `Score: **${r.score}/100 (grade ${r.grade})** · generated by pbidocs.com/health-check on ${new Date().toISOString().slice(0, 10)}`,
    '',
  );
  L.push('| Model size | Tables | Columns | Measures | Relationships | Possible saving |', '|---|---|---|---|---|---|');
  L.push(
    `| ${fmtBytes(s.totalSize)} | ${s.tables} | ${s.columns} | ${s.measures} | ${s.relationships} | ${s.possibleSaving ? 'up to ' + fmtBytes(s.possibleSaving) : '–'} |`,
    '',
  );
  if (ai) {
    L.push('## Summary', '', ai.summary, '');
    if (ai.priorities.length) {
      L.push('### Do these first', '');
      ai.priorities.forEach((p, i) => L.push(`${i + 1}. ${p}`));
      L.push('');
    }
  }
  L.push('## Findings', '');
  if (!r.findings.length) L.push('No problems found by the automated checks.', '');
  for (const f of r.findings) {
    L.push(`### [${f.severity.toUpperCase()}] ${f.title}`, '', f.detail, '', `**Fix:** ${f.fix}`, '');
    if (f.learn) L.push(`More: https://pbidocs.com${f.learn}`, '');
    if (f.list) {
      f.list.forEach((x) => L.push(`- \`${x}\``));
      L.push('');
    }
  }
  L.push('## Largest tables', '', '| Table | Size | Rows |', '|---|---|---|');
  r.topTables.forEach((t) => L.push(`| ${t.name} | ${fmtBytes(t.size)} | ${fmtInt(t.rows)} |`));
  L.push('', '## Largest columns', '', '| Column | Size | Distinct values |', '|---|---|---|');
  r.topColumns.forEach((c) => L.push(`| ${c.name} | ${fmtBytes(c.size)} | ${fmtInt(c.cardinality)} |`));
  if (ai && ai.measures.length) {
    L.push('', '## Measure descriptions (AI-written, please review)', '', '| Measure | Description |', '|---|---|');
    ai.measures.forEach((m) => L.push(`| ${m.name.replace(/\|/g, '\\|')} | ${m.description.replace(/\|/g, '\\|')} |`));
  }
  return L.join('\n');
}

// A short version for pull requests, Slack, or a client email: score, stats, one line per finding.
function buildSummary(r: HealthReport) {
  const s = r.stats;
  const L = [
    `**Model health check: ${r.modelName}** · ${r.score}/100 (grade ${r.grade})`,
    '',
    `${fmtBytes(s.totalSize)} · ${s.tables} tables · ${s.columns} columns · ${s.measures} measures · ${s.relationships} relationships${s.possibleSaving ? ' · possible saving up to ' + fmtBytes(s.possibleSaving) : ''}`,
    '',
  ];
  if (!r.findings.length) L.push('No problems found by the automated checks.');
  for (const f of r.findings) L.push(`- **[${f.severity.toUpperCase()}] ${f.title}**: ${f.fix}`);
  L.push('', '_Checked in the browser with the free health check at https://pbidocs.com/health-check_');
  return L.join('\n');
}

function downloadMarkdown(r: HealthReport, ai: AiResult | null) {
  const blob = new Blob([buildMarkdown(r, ai)], { type: 'text/markdown' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `health-check-${(r.modelName || 'model').replace(/[^\w-]+/g, '-').slice(0, 60)}.md`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
