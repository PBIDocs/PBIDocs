import fs from 'node:fs';
import path from 'node:path';
import Link from 'next/link';
import type { Metadata } from 'next';
import {
  ArrowRight,
  BookOpen,
  Sigma,
  Database,
  Table,
  Cloud,
  BarChart3,
  Server,
  TrendingUp,
  Sparkles,
  Shield,
  FlaskConical,
  Terminal,
  Workflow,
  Gauge,
  TriangleAlert,
  Wrench,
  Activity,
  ListChecks,
  CalendarClock,
  Cog,
  LockOpen,
  ChartLine,
  ChartColumnDecreasing,
  ChartScatter,
  ChartSpline,
  Weight,
  Dumbbell,
  GraduationCap,
  HeartPulse,
  UserCheck,
} from 'lucide-react';
import { REVIEW_TURNAROUND, reviewPriceLabel } from '@/lib/model-review';
import { NewsletterForm } from '@/components/newsletter-form';
import { HeroSearch } from '@/components/hero-search';
import { SpotlightCard } from '@/components/spotlight-card';
import { FunctionTicker } from '@/components/function-ticker';
import { FreeStatsMatrix } from '@/components/free-stats-matrix';
import { playgroundCount } from '@/lib/playground-entries';
import { DaxBuilderTeaser } from '@/components/dax-builder-teaser';
import { tools } from '@/lib/tools';
import { EXERCISES, LEVELS } from '@/lib/dax-exercises';
import { DOMAINS, PL300_QUESTIONS } from '@/lib/pl300';
import { DP600_QUESTIONS } from '@/lib/dp600';
import { DividePlayground } from '@/components/divide-playground';
import { LookupValueAnatomyDiagram } from '@/components/lookupvalue-anatomy-diagram';
import { RiskMatrixGrid } from '@/components/risk-matrix-anatomy-diagram';
import { source } from '@/lib/source';
import { getBlogPosts } from '@/lib/blog-source';
import { changelog } from '@/lib/changelog';
import { HeroDotGrid } from '@/components/hero-dot-grid';
import { getTutorials } from '@/lib/tutorial-source';
import docsMeta from '@/content/docs/meta.json';

export const metadata: Metadata = {
  title: {
    absolute: 'PBIDocs: Interactive Power BI Docs and Free Tools',
  },
  description:
    'Interactive Power BI docs and free browser tools: DAX, Power Query, modeling, and Fabric, with live examples you can edit and generators that need no sign-in.',
  alternates: {
    canonical: '/',
  },
};

const topics = [
  {
    title: 'DAX',
    description:
      'Learn measures, functions, filter context, and advanced calculations.',
    href: '/docs/dax/introduction',
    icon: Sigma,
  },
  {
    title: 'Power Query',
    description:
      'Master data transformation using M language and query techniques.',
    href: '/docs/power-query',
    icon: Database,
  },
  {
    title: 'Data Modeling',
    description:
      'Build efficient star schemas, relationships, and semantic models.',
    href: '/docs/modeling/introduction',
    icon: Table,
  },
  {
    title: 'Microsoft Fabric',
    description:
      'Explore Lakehouse, Warehouse, pipelines, and modern analytics.',
    href: '/docs/fabric/introduction',
    icon: Cloud,
  },
  {
    title: 'Visuals',
    description:
      'Design effective charts, tables, slicers, and custom formatting.',
    href: '/docs/visuals/charts',
    icon: BarChart3,
  },
  {
    title: 'Power BI Service',
    description:
      'Manage workspaces, dashboards, scheduled refresh, and security.',
    href: '/docs/power-bi-service/workspaces',
    icon: Server,
  },
  {
    title: 'DAX Patterns',
    description:
      'Ready-made patterns for totals, ranking, and running calculations.',
    href: '/docs/dax-patterns/totals',
    icon: TrendingUp,
  },
  {
    title: 'AI-Assisted Power BI',
    description:
      'Use AI to accelerate DAX, Power Query, modeling, and report development.',
    href: '/docs/ai-power-bi/introduction',
    icon: Sparkles,
  },
  {
    title: 'Governance',
    description:
      'Reference sheets for RLS matrices, gateway architecture, and report themes.',
    href: '/docs/governance/rls-matrix',
    icon: Shield,
  },
];

const stats = [
  {
    value: `${source.getPages().length + getBlogPosts().length + getTutorials().length}+`,
    label: 'Pages',
  },
  {
    value: `${source.getPages().filter((page) => page.url.startsWith('/docs/dax/')).length}+`,
    label: 'DAX Pages',
  },
  { value: `${docsMeta.pages.length}`, label: 'Topics' },
];

// Docs pages with a live, editable playground, counted at build time.
const playgroundPages = (fs.readdirSync(path.join(process.cwd(), 'content/docs'), { recursive: true }) as string[])
  .filter((f) => f.endsWith('.mdx'))
  .filter((f) => /<[A-Za-z]+Playground\b/.test(fs.readFileSync(path.join(process.cwd(), 'content/docs', f), 'utf8')))
  .length;

// Distinct anatomy diagrams used anywhere in the content, counted at build time.
const diagramCount = new Set(
  (fs.readdirSync(path.join(process.cwd(), 'content'), { recursive: true }) as string[])
    .filter((f) => f.endsWith('.mdx'))
    .flatMap((f) =>
      fs.readFileSync(path.join(process.cwd(), 'content', f), 'utf8').match(/<[A-Za-z]+(?:Diagram|Explorer|Stepper|Chooser|Triage)\b/g) ?? [],
    ),
).size;

// Counted from the content at build time, so the dot-matrix display stays true.
const freeTools = tools.filter((t) => !t.ai);
const freeStats = [
  {
    value: `${source.getPages().length + getBlogPosts().length + getTutorials().length}+`,
    label: 'pages of docs, tutorials, and guides',
  },
  { value: String(getTutorials().length), label: 'step-by-step dashboard tutorials' },
  { value: String(freeTools.length), label: 'generators, free and unlimited' },
  { value: '0', label: 'sign-ins to read the docs or use a generator' },
];

// Each hook is a real result from that tutorial's own dataset.
const engineeringTutorials = [
  {
    href: '/tutorials/build-an-evm-dashboard',
    title: 'Earned Value Management',
    hook: 'CPI 0.90, SPI 0.64, and Earned Schedule: 41 days behind, heading for November 2.',
    icon: Gauge,
  },
  {
    href: '/tutorials/build-a-risk-register-dashboard',
    title: 'Risk Register & Matrix',
    hook: 'Latest-assessment logic and a 5×5 heat map on disconnected axes.',
    icon: TriangleAlert,
  },
  {
    href: '/tutorials/build-an-fmea-dashboard',
    title: 'FMEA & RPN',
    hook: 'Catch the Severity 9 failure mode hiding at the lowest RPN.',
    icon: Wrench,
  },
  {
    href: '/tutorials/build-a-reliability-mtbf-mttr-dashboard',
    title: 'Reliability (MTBF / MTTR)',
    hook: 'MTBF, MTTR, and 97.0% availability from a raw failure log.',
    icon: Activity,
  },
  {
    href: '/tutorials/build-a-requirements-traceability-matrix',
    title: 'Requirements Traceability',
    hook: '87.5% covered, 62.5% verified, and the exact gap list.',
    icon: ListChecks,
  },
  {
    href: '/tutorials/build-a-schedule-risk-monte-carlo-dashboard',
    title: 'Schedule Risk (Monte Carlo)',
    hook: '10,000 runs in DAX: a 9% chance of the plan date, P80 34 days later.',
    icon: CalendarClock,
  },
  {
    href: '/tutorials/build-an-spc-control-chart-dashboard',
    title: 'SPC Control Charts',
    hook: 'Flag the shift at S21 while all 30 parts are still in spec, and Cpk 1.45 to 0.82.',
    icon: ChartLine,
  },
  {
    href: '/tutorials/build-a-pareto-chart-dashboard',
    title: 'Pareto Analysis',
    hook: 'Wrong polarity: 4% of the defects, 30% of the rework cost. Rank by both.',
    icon: ChartColumnDecreasing,
  },
  {
    href: '/tutorials/build-a-weibull-reliability-dashboard',
    title: 'Weibull Reliability',
    hook: 'MTBF said 11,087 hours. β 2.76 says 3 in 4 pumps fail before the 10,000-hour swap.',
    icon: ChartScatter,
  },
  {
    href: '/tutorials/build-a-tpm-mass-budget-dashboard',
    title: 'TPM Mass Budget',
    hook: 'Never over the 500 kg limit, yet amber from PDR: 8.0% margin at CDR against a 9% plan.',
    icon: Weight,
  },
  {
    href: '/tutorials/build-a-reliability-growth-dashboard',
    title: 'Reliability Growth',
    hook: 'Cumulative MTBF said 133 hours against a 250-hour requirement. The design was at 220, about 770 test hours away.',
    icon: ChartSpline,
  },
];

export default function HomePage() {
  // Freshness line under the hero stats: the latest changelog date, and how many entries
  // landed in the 7 days up to it.
  const lastUpdated = changelog[0].date;
  const weekStart = new Date(`${lastUpdated}T00:00:00Z`).getTime() - 6 * 86_400_000;
  const recentAdditions = changelog
    .filter((d) => new Date(`${d.date}T00:00:00Z`).getTime() >= weekStart)
    .reduce((n, d) => n + d.entries.length, 0);
  const lastUpdatedLabel = new Date(`${lastUpdated}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const [latestTutorial] = getTutorials();
  const latestPosts = getBlogPosts().slice(0, 2);

  const siteJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': 'https://pbidocs.com/#website',
        name: 'PBIDocs',
        url: 'https://pbidocs.com',
        description:
          'Power BI documentation, tutorials, and free tools: DAX, Power Query, data modeling, error fixes, and systems engineering dashboards.',
        inLanguage: 'en',
        publisher: { '@id': 'https://pbidocs.com/#organization' },
      },
      {
        '@type': 'Organization',
        '@id': 'https://pbidocs.com/#organization',
        name: 'PBIDocs',
        url: 'https://pbidocs.com',
        logo: 'https://pbidocs.com/icon.svg',
      },
    ],
  };

  return (
    <div className="relative overflow-hidden flex flex-col items-center text-center px-6 py-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }}
      />
      <div className="absolute inset-0 -z-10 overflow-hidden">
        {/* Hero background: a faint dot grid that fades out at the edges, plus one glow behind the
            Formula Builder (or behind the headline on narrow screens, where the columns stack). */}
        <HeroDotGrid />
        <div className="absolute right-[12%] top-[160px] hidden h-[420px] w-[620px] rounded-full bg-fd-primary/15 blur-[90px] lg:block" />
        <div className="absolute left-1/2 top-[-120px] h-[420px] w-[700px] -translate-x-1/2 rounded-full bg-fd-primary/10 blur-3xl lg:hidden" />
      </div>

      {/* Hero */}
      <section className="w-full max-w-6xl animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-8">
          <div className="text-center lg:text-left">
            <div className="mb-6 inline-flex rounded-full border px-4 py-1 text-sm text-fd-muted-foreground">
              Power BI + AI Documentation Platform
            </div>

            <h1 className="mb-6 text-5xl leading-[1.05] font-bold tracking-tighter sm:text-6xl lg:text-7xl">
              Master <span className="text-fd-primary">Power BI</span>.
              <br />
              Build smarter with AI.
            </h1>

            <p className="mx-auto mb-8 max-w-xl text-lg text-fd-muted-foreground lg:mx-0">
              Learn DAX, Power Query, Data Modeling, Microsoft Fabric, and AI-assisted
              Power BI development with clear documentation and practical examples.
            </p>

            <div className="mb-8">
              <HeroSearch />
            </div>

            <div className="flex flex-wrap justify-center gap-4 lg:justify-start">
              <Link
                href="/docs"
                className="rounded-lg bg-fd-primary px-6 py-3 font-semibold text-fd-primary-foreground hover:bg-fd-primary/90"
              >
                Browse Documentation
              </Link>

              <Link
                href="/docs/getting-started/introduction"
                className="rounded-lg border px-6 py-3 font-semibold hover:bg-fd-muted"
              >
                Get Started
              </Link>
            </div>
          </div>

          <div>
            <div className="mb-3 flex items-center justify-center gap-1.5 lg:justify-start">
              <Sparkles className="size-3.5 text-fd-primary" />
              <span className="text-xs font-semibold text-fd-primary">AI-Powered — try it live</span>
            </div>
            <DaxBuilderTeaser />
            <p className="mt-3 text-center text-sm text-fd-muted-foreground lg:text-left">
              Describe a calculation in plain English, get back a real DAX measure or Power Query
              M step.{' '}
              <Link
                href="/tools/dax-formula-builder"
                className="inline-flex items-center gap-1 font-medium text-fd-primary hover:underline"
              >
                Try the Formula Builder
                <ArrowRight className="size-3.5" />
              </Link>
            </p>
          </div>
        </div>

        <div className="mt-14 flex justify-center gap-10">
          {stats.map((stat) => (
            <div key={stat.label}>
              <div className="text-3xl font-bold text-fd-primary">{stat.value}</div>
              <div className="text-sm text-fd-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>

        <p className="mt-8 text-center text-sm text-fd-muted-foreground">
          Updated <time dateTime={lastUpdated}>{lastUpdatedLabel}</time> · {recentAdditions} additions in the last
          week ·{' '}
          <Link href="/changelog" className="font-medium text-fd-primary hover:underline">
            See what&apos;s new
          </Link>
        </p>
      </section>

      {/* Function Ticker */}
      <section className="mt-16 w-full max-w-5xl">
        <FunctionTicker />
      </section>

      {/* Check your model: free health check, then the paid expert review */}
      <section className="mt-16 w-full max-w-5xl">
        <div className="grid gap-6 md:grid-cols-2">
          <SpotlightCard className="rounded-2xl border border-fd-border bg-fd-card/40">
            <div className="flex h-full flex-col p-8 text-left">
              <span className="mb-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-fd-primary/10 px-3 py-1 text-xs font-semibold text-fd-primary">
                <HeartPulse className="size-3.5" />
                Free · runs in your browser
              </span>
              <h2 className="mb-3 text-2xl font-bold tracking-tight">Check your model&apos;s health</h2>
              <p className="mb-6 flex-1 text-fd-muted-foreground">
                Drop in a .vpax from DAX Studio and see what&apos;s making your numbers wrong and your model slow:
                unmatched keys, hidden date tables, unused columns, risky DAX. Scored in under a minute, and your
                file is never uploaded.
              </p>
              <Link
                href="/health-check?utm_source=pbidocs&utm_medium=home"
                className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-fd-primary px-5 py-2.5 text-sm font-semibold text-fd-primary-foreground hover:bg-fd-primary/90"
              >
                Run the free health check
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </SpotlightCard>
          <SpotlightCard className="rounded-2xl border border-fd-border bg-fd-card/40">
            <div className="flex h-full flex-col p-8 text-left">
              <span className="mb-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-fd-primary/10 px-3 py-1 text-xs font-semibold text-fd-primary">
                <UserCheck className="size-3.5" />
                Expert review
              </span>
              <h2 className="mb-3 text-2xl font-bold tracking-tight">Get an expert to fix it with you</h2>
              <p className="mb-6 flex-1 text-fd-muted-foreground">
                A Power BI developer reviews your model, sends the exact DAX and Power Query changes in priority
                order, and walks you through them on a 30-minute call or by email. Report within {REVIEW_TURNAROUND}.{' '}
                {reviewPriceLabel}.
              </p>
              <Link
                href="/model-review?utm_source=pbidocs&utm_medium=home"
                className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-fd-border px-5 py-2.5 text-sm font-semibold hover:bg-fd-muted"
              >
                See the model review
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </SpotlightCard>
        </div>
      </section>

      {/* Live Playground CTA */}
      <section className="mt-16 w-full max-w-5xl">
        <SpotlightCard className="rounded-2xl border border-fd-border bg-fd-card/40">
          <div className="p-8 text-left sm:p-10">
            <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-fd-primary/10 px-3 py-1 text-xs font-semibold text-fd-primary">
              <FlaskConical className="size-3.5" />
              On every function page
            </span>
            <h2 className="mb-3 text-3xl font-bold tracking-tight">
              Don&apos;t just read the example — try it yourself
            </h2>
            <p className="mb-2 max-w-2xl text-fd-muted-foreground">
              Edit the numbers in a real, live example — right on the page, no Excel required —
              and watch the result recalculate instantly. {playgroundPages} function pages have one so far,
              across DAX and Power Query M.
            </p>
            <p className="mb-6 max-w-2xl text-sm text-fd-muted-foreground/70">
              Completely free, unlimited — it&apos;s just math running in your browser, not an API
              call.
            </p>
            <div className="max-w-xl">
              <DividePlayground showAskAi={false} showPresets />
            </div>
            <div className="mt-2 flex flex-wrap gap-3">
              <Link
                href="/playground"
                className="inline-flex items-center gap-1.5 rounded-lg bg-fd-primary px-5 py-2.5 text-sm font-semibold text-fd-primary-foreground hover:bg-fd-primary/90"
              >
                Browse all {playgroundCount} live examples
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/docs/dax/divide"
                className="inline-flex items-center gap-1.5 rounded-lg border border-fd-border px-5 py-2.5 text-sm font-semibold hover:bg-fd-muted"
              >
                Open DIVIDE() &amp; ask AI about it
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/dax-practice"
                className="inline-flex items-center gap-1.5 rounded-lg border border-fd-border px-5 py-2.5 text-sm font-semibold hover:bg-fd-muted"
              >
                Test yourself: DAX practice
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </SpotlightCard>
      </section>

      {/* Practise & prepare */}
      <section className="mt-10 w-full max-w-5xl">
        <div className="grid gap-6 md:grid-cols-2">
          <SpotlightCard className="rounded-2xl border border-fd-border bg-fd-card/40">
            <div className="flex h-full flex-col p-8 text-left">
              <span className="mb-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-fd-primary/10 px-3 py-1 text-xs font-semibold text-fd-primary">
                <Dumbbell className="size-3.5" />
                DAX practice
              </span>
              <h2 className="mb-3 text-2xl font-bold tracking-tight">Do you know what this returns?</h2>
              <p className="mb-4 text-fd-muted-foreground">
                {EXERCISES.length} questions on one small model you can check by hand: filter context, iterators,
                time intelligence, and real bugs to fix. Every answer explains why.
              </p>
              <div className="mb-5 rounded-lg border border-fd-border bg-fd-background p-4">
                <p className="mb-2 text-xs text-fd-muted-foreground">A table with one row per product:</p>
                <code className="block font-mono text-sm">Sales Rank = RANKX ( Product, [Total Sales] )</code>
                <p className="mt-2 text-sm font-medium">What does the second-best product&apos;s row show?</p>
              </div>
              <p className="mb-5 text-xs text-fd-muted-foreground">{LEVELS.join(' · ')}</p>
              <Link
                href="/dax-practice#rankx-no-all"
                className="mt-auto inline-flex w-fit items-center gap-1.5 rounded-lg bg-fd-primary px-5 py-2.5 text-sm font-semibold text-fd-primary-foreground hover:bg-fd-primary/90"
              >
                Find out, then try the rest
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </SpotlightCard>
          <SpotlightCard className="rounded-2xl border border-fd-border bg-fd-card/40">
            <div className="flex h-full flex-col p-8 text-left">
              <span className="mb-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-fd-primary/10 px-3 py-1 text-xs font-semibold text-fd-primary">
                <GraduationCap className="size-3.5" />
                PL-300 exam
              </span>
              <h2 className="mb-3 text-2xl font-bold tracking-tight">A free PL-300 study guide</h2>
              <p className="mb-4 text-fd-muted-foreground">
                Every skill in Microsoft&apos;s exam outline, all{' '}
                {DOMAINS.reduce((n, d) => n + d.areas.reduce((m, a) => m + a.skills.length, 0), 0)}, linked to a
                page that teaches it, plus {PL300_QUESTIONS.length} scenario questions in the exam&apos;s style.
              </p>
              <div className="mb-5 grid grid-cols-2 gap-2">
                {DOMAINS.map((d) => (
                  <div key={d.id} className="rounded-lg border border-fd-border bg-fd-background px-3 py-2">
                    <p className="text-sm font-bold tabular-nums">{d.weight}</p>
                    <p className="text-xs text-fd-muted-foreground">{d.name}</p>
                  </div>
                ))}
              </div>
              <Link
                href="/pl-300"
                className="mt-auto inline-flex w-fit items-center gap-1.5 rounded-lg border border-fd-border px-5 py-2.5 text-sm font-semibold hover:bg-fd-muted"
              >
                Open the study guide
                <ArrowRight className="size-4" />
              </Link>
              <p className="mt-4 text-sm text-fd-muted-foreground">
                Working in Fabric?{' '}
                <Link href="/dp-600" className="font-medium text-fd-primary hover:underline">
                  The DP-600 study guide
                </Link>{' '}
                has {DP600_QUESTIONS.length} more questions.
              </p>
            </div>
          </SpotlightCard>
        </div>
      </section>

      {/* Free Tools */}
      <section className="mt-10 w-full max-w-5xl">
        <SpotlightCard className="rounded-2xl border border-fd-border bg-fd-card/40">
          <div className="p-8 text-left sm:p-10">
            <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-fd-primary/10 px-3 py-1 text-xs font-semibold text-fd-primary">
              <Wrench className="size-3.5" />
              Free generators
            </span>
            <h2 className="mb-3 text-3xl font-bold tracking-tight">Skip the boilerplate</h2>
            <p className="mb-6 max-w-2xl text-fd-muted-foreground">
              The date table, the time intelligence measures, the format string you look up every
              time, the EVM and MTBF numbers for this month&apos;s status report. Pick your options, check the preview, and paste the result into your model.
              Free and unlimited, running entirely in your browser.
            </p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {tools
                .filter((t) => !t.ai)
                .slice(0, 6)
                .map((t) => (
                  <Link
                    key={t.href}
                    href={t.href}
                    className="group flex flex-col gap-2 rounded-lg border border-fd-border p-4 transition-colors hover:border-fd-primary/50 hover:bg-fd-accent/50"
                  >
                    <t.icon className="size-5 text-fd-primary" />
                    <span className="text-sm font-semibold transition-colors group-hover:text-fd-primary">
                      {t.title}
                    </span>
                    <span className="text-sm text-fd-muted-foreground">{t.description}</span>
                  </Link>
                ))}
            </div>
            <Link
              href="/tools"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-fd-muted-foreground transition-colors hover:text-fd-primary"
            >
              All {tools.length} tools, including the AI Formula Builder
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </SpotlightCard>
      </section>

      {/* Anatomy Diagram CTA */}
      <section className="mt-10 w-full max-w-5xl">
        <SpotlightCard className="rounded-2xl border border-fd-border bg-fd-card/40">
          <div className="p-8 text-left sm:p-10">
            <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-fd-primary/10 px-3 py-1 text-xs font-semibold text-fd-primary">
              <Workflow className="size-3.5" />
              On DAX, Power Query &amp; modeling pages
            </span>
            <h2 className="mb-3 text-3xl font-bold tracking-tight">
              See exactly <em className="not-italic text-fd-primary">how</em> a formula finds its
              answer
            </h2>
            <p className="mb-6 max-w-2xl text-fd-muted-foreground">
              A color-coded diagram walks each argument straight from the formula to the exact
              piece of data it touches — numbered badges tying search values to matched rows,
              branches to their results, filters to the rows they keep. No more guessing which
              argument did what, or where a result came from. {diagramCount} of these are live today, across
              DAX functions, modeling concepts, and systems-engineering patterns.
            </p>
            <div className="max-w-xl">
              <LookupValueAnatomyDiagram />
            </div>
            <div className="mt-2 flex flex-wrap gap-3">
              <Link
                href="/docs/dax/lookupvalue#anatomy-diagram"
                className="inline-flex items-center gap-1.5 rounded-lg bg-fd-primary px-5 py-2.5 text-sm font-semibold text-fd-primary-foreground hover:bg-fd-primary/90"
              >
                Open LOOKUPVALUE() full page
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/docs/modeling/relationships#anatomy-diagram"
                className="inline-flex items-center gap-1.5 rounded-lg border border-fd-border px-5 py-2.5 text-sm font-semibold hover:bg-fd-muted"
              >
                See a Relationship visualized
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </SpotlightCard>
      </section>

      {/* Systems & Program Engineering */}
      <section className="mt-10 w-full max-w-5xl">
        <SpotlightCard className="rounded-2xl border border-fd-border bg-fd-card/40">
          <div className="grid grid-cols-1 gap-8 p-8 text-left sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
            <div>
              <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-fd-primary/10 px-3 py-1 text-xs font-semibold text-fd-primary">
                <Cog className="size-3.5" />
                For systems &amp; program engineers
              </span>
              <h2 className="mb-3 text-3xl font-bold tracking-tight">
                Beyond the sales report
              </h2>
              <p className="mb-6 max-w-2xl text-fd-muted-foreground">
                Full Power BI builds for the work engineering programs actually report on, each with
                a real dataset, every DAX measure, and a diagram whose numbers match the tutorial
                exactly.
              </p>
              <div className="space-y-2">
                {engineeringTutorials.map((t) => (
                  <Link
                    key={t.href}
                    href={t.href}
                    className="group flex items-start gap-3 rounded-lg border border-fd-border p-3 transition-colors hover:border-fd-primary/50 hover:bg-fd-accent/50"
                  >
                    <t.icon className="mt-0.5 size-4 shrink-0 text-fd-primary" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold transition-colors group-hover:text-fd-primary">
                        {t.title}
                      </span>
                      <span className="block text-sm text-fd-muted-foreground">{t.hook}</span>
                    </span>
                    <ArrowRight className="mt-0.5 size-4 shrink-0 text-fd-muted-foreground transition-transform group-hover:translate-x-1" />
                  </Link>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
                <Link
                  href="/blog/systems-engineering-dax-patterns-cheat-sheet"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-fd-muted-foreground transition-colors hover:text-fd-primary"
                >
                  Every pattern on one cheat sheet
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/tools"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-fd-muted-foreground transition-colors hover:text-fd-primary"
                >
                  {tools.filter((t) => t.group === 'engineering').length} free engineering tools, including a
                  Monte Carlo schedule simulator
                  <ArrowRight className="size-4 shrink-0" />
                </Link>
              </div>
            </div>
            <div className="rounded-xl border border-fd-border bg-fd-background p-4">
              <p className="mb-2 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
                Risk matrix, from the tutorial&apos;s data
              </p>
              <RiskMatrixGrid />
            </div>
          </div>
        </SpotlightCard>
      </section>

      {/* Topics */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-24 max-w-5xl w-full">
        {topics.map((topic) => (
          <Link
            key={topic.title}
            href={topic.href}
            className="group rounded-xl border border-fd-border p-6 text-left transition-all duration-300 hover:-translate-y-1 hover:border-fd-primary/50 hover:bg-fd-accent/50 hover:shadow-md">
            <topic.icon className="mb-3 size-6 text-fd-primary" />
            <h2 className="text-xl font-semibold mb-2 group-hover:text-fd-primary transition-colors">
              {topic.title}
            </h2>

            <p className="text-fd-muted-foreground">
              {topic.description}
            </p>
          </Link>
        ))}
      </section>

      {/* Blog & Tutorials */}
      <section className="mt-24 w-full max-w-5xl text-left">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">From the Blog & Tutorials</h2>
            <p className="mt-1 text-fd-muted-foreground">
              Real fixes, cheat sheets, and full builds — not just reference pages.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {latestTutorial && (
            <SpotlightCard className="rounded-xl border border-fd-border bg-fd-card/40 lg:col-span-2">
              <Link href={`/tutorials/${latestTutorial.slug}`} className="group block p-8">
                <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-fd-primary/10 px-3 py-1 text-xs font-semibold text-fd-primary">
                  <BookOpen className="size-3.5" />
                  Featured Tutorial
                </span>
                <h3 className="mb-2 text-2xl font-semibold transition-colors group-hover:text-fd-primary">
                  {latestTutorial.title}
                </h3>
                <p className="mb-4 text-fd-muted-foreground">{latestTutorial.description}</p>
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-fd-primary">
                  Start building
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </SpotlightCard>
          )}

          <div className="flex flex-col gap-4">
            {latestPosts.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group flex-1 rounded-xl border border-fd-border p-5 transition-all duration-300 hover:-translate-y-1 hover:border-fd-primary/50 hover:bg-fd-accent/50 hover:shadow-md"
              >
                <h3 className="mb-1.5 font-semibold transition-colors group-hover:text-fd-primary">
                  {post.title}
                </h3>
                <p className="text-sm text-fd-muted-foreground line-clamp-2">{post.description}</p>
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-6 flex justify-center gap-6 text-sm font-medium">
          <Link href="/blog" className="text-fd-muted-foreground transition-colors hover:text-fd-primary">
            View all blog posts →
          </Link>
          <Link
            href="/tutorials"
            className="text-fd-muted-foreground transition-colors hover:text-fd-primary"
          >
            View all tutorials →
          </Link>
        </div>
      </section>

      {/* AI Agents / llms.txt */}
      <section className="mt-24 w-full max-w-5xl text-left">
        <div className="grid grid-cols-1 items-center gap-8 rounded-2xl border border-fd-border bg-fd-card/40 p-8 sm:p-10 lg:grid-cols-2">
          <div>
            <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-fd-primary/10 px-3 py-1 text-xs font-semibold text-fd-primary">
              <Terminal className="size-3.5" />
              For AI Agents
            </span>
            <h2 className="mb-3 text-3xl font-bold tracking-tight">
              This site talks to AI agents directly.
            </h2>
            <p className="mb-6 text-fd-muted-foreground">
              Every doc page is also available as a plain-text index, purpose-built for LLMs and
              coding assistants to read directly instead of scraping rendered HTML —{' '}
              <code className="rounded bg-fd-secondary px-1.5 py-0.5 text-sm">llms.txt</code> is
              an emerging convention several sites (including this one) already support.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="/llms.txt"
                className="inline-flex items-center gap-1.5 rounded-lg bg-fd-primary px-5 py-2.5 text-sm font-semibold text-fd-primary-foreground hover:bg-fd-primary/90"
              >
                View /llms.txt
                <ArrowRight className="size-4" />
              </a>
              <a
                href="/llms-full.txt"
                className="inline-flex items-center gap-1.5 rounded-lg border border-fd-border px-5 py-2.5 text-sm font-semibold hover:bg-fd-muted"
              >
                View /llms-full.txt
                <ArrowRight className="size-4" />
              </a>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-fd-border bg-fd-secondary/50 font-mono text-xs sm:text-sm">
            <div className="flex items-center gap-1.5 border-b border-fd-border px-3 py-2">
              <span className="size-2.5 rounded-full bg-fd-muted-foreground/30" />
              <span className="size-2.5 rounded-full bg-fd-muted-foreground/30" />
              <span className="size-2.5 rounded-full bg-fd-muted-foreground/30" />
              <span className="ml-2 text-fd-muted-foreground">llms.txt</span>
            </div>
            <pre className="overflow-x-auto p-4 leading-relaxed whitespace-pre">
              <span className="text-fd-primary">$ curl https://pbidocs.com/llms.txt</span>
              {'\n\n'}
              <span className="text-fd-muted-foreground"># Docs</span>
              {'\n\n'}
              {'- Getting Started\n'}
              {'  - [Getting Started]\n'}
              {'    (/docs/getting-started):\n'}
              {'    Start here to install Power BI\n'}
              {'    Desktop and learn the basics.\n'}
              {'- AI-Assisted Power BI\n'}
              {'  - [DAX with AI]\n'}
              {'    (/docs/ai-power-bi/dax-with-ai):\n'}
              {'    Use AI to write, explain, and\n'}
              {'    debug DAX calculations faster.\n'}
              <span className="text-fd-muted-foreground">{'\n...\n'}</span>
            </pre>
          </div>
        </div>
      </section>

      {/* Free from day one */}
      <section className="mt-24 w-full max-w-5xl text-left">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <div>
            <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-fd-primary/10 px-3 py-1 text-xs font-semibold text-fd-primary">
              <LockOpen className="size-3.5" />
              No paywall on the basics
            </span>
            <h2 className="mb-3 text-3xl font-bold tracking-tight sm:text-4xl">Free from day one</h2>
            <p className="mb-6 max-w-md text-fd-muted-foreground">
              Every doc page, tutorial, and anatomy diagram is free to read, and the {freeTools.length} generators are
              free to use as often as you like. No account, no trial clock. The generators run in your browser. Nothing
              you paste is sent anywhere unless you choose an AI feature.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/docs"
                className="inline-flex items-center gap-1.5 rounded-lg bg-fd-primary px-5 py-2.5 text-sm font-semibold text-fd-primary-foreground hover:bg-fd-primary/90"
              >
                Browse the docs
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/tools"
                className="inline-flex items-center gap-1.5 rounded-lg border border-fd-border px-5 py-2.5 text-sm font-semibold hover:bg-fd-muted"
              >
                Try a free tool
              </Link>
            </div>
          </div>
          <FreeStatsMatrix stats={freeStats} />
        </div>
      </section>

      {/* Newsletter */}
      <section
        className="relative mt-24 flex w-full max-w-5xl flex-col items-center gap-4 rounded-xl border border-transparent p-8 text-center"
        style={{
          background: `
            linear-gradient(color-mix(in srgb, var(--color-fd-background) 97%, var(--color-fd-primary)), color-mix(in srgb, var(--color-fd-background) 97%, var(--color-fd-primary))) padding-box,
            linear-gradient(135deg, color-mix(in srgb, var(--color-fd-primary) 45%, transparent), transparent 55%, color-mix(in srgb, var(--color-fd-primary) 25%, transparent)) border-box
          `,
        }}
      >
        <div>
          <h2 className="text-xl font-semibold">Stay in the loop</h2>
          <p className="mt-1 text-fd-muted-foreground">
            New Power BI content, sent occasionally. No spam.
          </p>
        </div>
        <NewsletterForm />
      </section>
    </div>
  );
}
