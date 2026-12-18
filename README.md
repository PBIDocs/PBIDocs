# PBIDocs

**[pbidocs.com](https://pbidocs.com)** — Power BI documentation, tutorials, and blog posts covering DAX, Power Query, data modeling, Microsoft Fabric, and AI-assisted Power BI development.

## What's here

- **[Docs](https://pbidocs.com/docs)** — 180+ reference pages across DAX (65 function pages), [DAX patterns](https://pbidocs.com/docs/dax-patterns) (dynamic segmentation, new vs returning customers, like-for-like, parent-child hierarchies, currency conversion and more), Power Query (including an M function reference), data modeling, Microsoft Fabric, the Power BI Service, visuals, governance, and AI-assisted workflows.
- **[DAX Function Reference](https://pbidocs.com/dax-functions)** — 100+ DAX functions, searchable and grouped by category, each linking to its PBIDocs page.
- **See-it-work examples** — every DAX function page has a worked example: the formula, the rows it reads, and the result, with numbered badges tying each part together.
- **[Tutorials](https://pbidocs.com/tutorials)** — end-to-end walkthroughs, building one real thing from a messy raw dataset through to a finished report, including systems engineering reports (earned value, requirements traceability, risk, reliability, FRACAS).
- **[Blog](https://pbidocs.com/blog)** — practical fixes for specific errors ("column contains a duplicate value," "the key didn't match any rows"), plus cheat sheets that don't fit the reference docs.
- **[Error Finder](https://pbidocs.com/errors)** — paste a Power BI, DAX, or Power Query error message and jump to the guide that fixes it.
- **[DAX Practice](https://pbidocs.com/dax-practice)** and **[PL-300 study guide](https://pbidocs.com/pl-300)** — multiple-choice DAX exercises, and every PL-300 exam skill mapped to the page that teaches it.
- **[Playground](https://pbidocs.com/playground)** — 75+ interactive "try it live" examples across DAX and Power Query M: edit real numbers and watch the actual result recalculate, right on the page.
- **Anatomy diagrams** — on 50+ function, modeling, and Service pages, a numbered, color-coded diagram ties each argument straight to the exact piece of data it touches.
- **[Tools](https://pbidocs.com/tools)** — free tools that run entirely in the browser:
  - **Power BI:** [DAX Syntax Checker & Formatter](https://pbidocs.com/tools/dax-syntax-checker), [Date Table Generator](https://pbidocs.com/tools/date-table-generator) (DAX or Power Query M), [Time Intelligence Generator](https://pbidocs.com/tools/time-intelligence-generator) (measures or a calculation group), [Format String Builder](https://pbidocs.com/tools/format-string-builder), and [Field Parameter Generator](https://pbidocs.com/tools/field-parameter-generator).
  - **Systems engineering:** [earned value (EVM)](https://pbidocs.com/tools/evm-calculator), [Monte Carlo schedule risk](https://pbidocs.com/tools/schedule-risk-simulator), [TPM margin](https://pbidocs.com/tools/tpm-margin-calculator), [reliability (MTBF/MTTR)](https://pbidocs.com/tools/reliability-calculator), [Crow-AMSAA reliability growth](https://pbidocs.com/tools/reliability-growth-calculator), [FRACAS backlog](https://pbidocs.com/tools/fracas-backlog), [Weibull analysis](https://pbidocs.com/tools/weibull-analysis), [SPC control charts](https://pbidocs.com/tools/control-chart-builder), [Pareto charts](https://pbidocs.com/tools/pareto-chart-builder), a [5×5 risk matrix](https://pbidocs.com/tools/risk-matrix-builder), [FMEA / RPN](https://pbidocs.com/tools/fmea-calculator), and a [requirements traceability matrix](https://pbidocs.com/tools/traceability-matrix-builder).
  - Each one previews its result and hands back ready-to-paste DAX.
- **[DAX Formula Builder](https://pbidocs.com/tools/dax-formula-builder)**, **[Model Health Check](https://pbidocs.com/health-check)**, and **Ask AI** — describe a calculation in plain English and get back a real DAX measure or Power Query M step, or have your model reviewed; a page-scoped AI chat panel is also available on every docs page.

Content is written in MDX and lives entirely in [`content/`](./content). Most pages include syntax-highlighted DAX/M/Power Query code, cross-links between related pages, and — where there's a real teaching point to show — an interactive playground, a see-it-work example, or an anatomy diagram, all implemented as React components under [`components/`](./components) and embedded directly in the MDX.

## Contributing

Found an error, an outdated screenshot, or a gap in the docs? Issues and PRs are welcome:

- **Something's wrong on a page** — every docs page has a "Report an issue" link at the bottom that opens a pre-filled GitHub issue.
- **Want to fix it yourself** — every docs page also has an "Edit this page" link pointing straight at the source file.
- **Missing a DAX function** — the [DAX Function Reference](https://pbidocs.com/dax-functions) has a "Request a page" link when a search finds nothing.
- **Bigger changes** (new pages, restructuring) — open an issue first so we're aligned on scope before you put in the work.

## Tech stack

- [Next.js](https://nextjs.org) (App Router, static export)
- [Fumadocs](https://fumadocs.dev) for the docs collection, search, and MDX pipeline
- [Tailwind CSS](https://tailwindcss.com)
- Deployed on [Cloudflare Pages](https://pages.cloudflare.com), with a [D1](https://developers.cloudflare.com/d1/) database backing the newsletter signup and page feedback widget
- [Cloudflare Pages Functions](./functions/api) power the AI features (Ask AI, DAX Formula Builder) and Stripe-backed subscription billing for the paid tier

## Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Before pushing, run the checks. The anchor and orphan checks read the built `out/` folder, so build first:

```bash
npx next build
npm run check:anchors             # broken in-page anchors
npm run check:orphans             # pages nothing links to
npm run check:dax-format          # every DAX snippet parses and is formatted
npm run check:error-guides        # Error Finder entries point at real posts
npm run check:function-reference  # DAX Function Reference links resolve
```

## Project structure

| Path | Description |
|---|---|
| `content/docs/` | Reference documentation, one folder per topic area, each with a `meta.json` controlling nav order. |
| `content/blog/` | Blog posts — flat MDX collection, no nested structure. |
| `content/tutorials/` | End-to-end tutorials — same flat-collection pattern as the blog. |
| `components/` | Shared MDX components, including every interactive playground and anatomy diagram, registered in `components/mdx.tsx` and embedded in content as plain JSX tags (e.g. `<DividePlayground />`). |
| `components/dax-example.tsx` | The see-it-work example table used on DAX function and pattern pages. |
| `app/docs/[[...slug]]/` | Docs page renderer. |
| `app/(home)/blog/`, `app/(home)/tutorials/` | Blog and tutorial listing/detail pages. |
| `app/(home)/playground/` | The interactive playground index, with search and DAX/Power Query filtering. |
| `app/(home)/tools/`, `lib/tools.ts` | The free tools; `lib/tools.ts` feeds both the tools hub and the homepage. |
| `app/(home)/errors/`, `lib/error-guides.ts` | The Error Finder page and the error messages it matches. |
| `app/(home)/dax-functions/`, `lib/dax-function-reference.ts` | The DAX Function Reference page and its function list. |
| `lib/source.ts`, `lib/blog-source.ts`, `lib/tutorial-source.ts` | Content source adapters for each collection. |
| `source.config.ts` | Fumadocs MDX collection definitions and frontmatter schemas. |
| `scripts/` | Content checks run by the `check:*` npm scripts. |
| `functions/api/` | Cloudflare Pages Functions backing the newsletter signup, page feedback widget, Ask AI, DAX Formula Builder, and Stripe billing. |

## License

No license has been set yet — all rights reserved by default. If you'd like to reuse content or code from this repo, open an issue.
