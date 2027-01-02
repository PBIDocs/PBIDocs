// Changelog entries, newest first. Feeds /changelog and the homepage 'last updated' line.
import Link from "next/link";
import type { ReactNode } from "react";

export const changelog: { date: string; entries: ReactNode[] }[] = [
  {
    date: "2027-01-02",
    entries: [
      <>
        New post:{" "}
        <Link href="/blog/power-bi-custom-visuals-six-ways">
          Six Ways to Make a Custom Visual in Power BI
        </Link>
        . Tick what your visual needs and see which of core visuals, AppSource, SVG
        measures, Deneb, Python/R (retiring May 2027) and the SDK still fit.
      </>,
      <>
        New tool: the{" "}
        <Link href="/tools/svg-measure-generator">SVG Measure Generator</Link>. Pick a
        progress bar, bullet chart, status pill or sparkline, set your measures, colors
        and thresholds, and copy a DAX measure that draws it in a table or matrix.
      </>,
      <>
        New page:{" "}
        <Link href="/docs/visuals/conditional-formatting">Conditional Formatting</Link>.
        Switch a Margin % column between Gradient, Rules, Field value and data bars,
        and see why Percent rules don&apos;t mean a percentage value.
      </>,
    ],
  },
  {
    date: "2027-01-01",
    entries: [
      <>
        New page:{" "}
        <Link href="/docs/visuals/html-svg-measures">HTML and SVG Measures</Link>.
        Progress bars in a table with an Image URL measure, KPI cards with the HTML
        Content visual, and a live example of what the measure returns and what the
        visual draws.
      </>,
      <>
        New diagram on <Link href="/docs/modeling/dimension-tables">Dimension Tables</Link>:
        rename one category in a flat table and in a star schema, and see why a missed
        row splits the totals.
      </>,
      <>
        New diagram on{" "}
        <Link href="/docs/power-query/transformations">Power Query Transformations</Link>:
        move Applied Steps up and down and see the exact error each wrong order causes.
      </>,
      <>
        New diagram on{" "}
        <Link href="/docs/modeling/referential-integrity">Unmatched Keys and the (Blank) Row</Link>:
        switch between Import, a hidden (Blank), Assume referential integrity and an
        Unknown member, and see where the unmatched rows go and what happens to the total.
      </>,
      <>
        New diagram on <Link href="/docs/modeling/fact-tables">Fact Tables</Link>: slide
        through four days of one product to compare transaction, periodic snapshot and
        accumulating snapshot rows.
      </>,
      <>
        New explorer on <Link href="/docs/dax/window-offset">WINDOW() &amp; OFFSET()</Link>:
        click a month and see which rows OFFSET, a moving average and a running total
        read, with and without PARTITIONBY.
      </>,
    ],
  },
  {
    date: "2026-12-31",
    entries: [
      <>
        New page:{" "}
        <Link href="/docs/visuals/what-if-parameters">What-If Parameters</Link>.
        Move a discount slicer and watch the measure recalculate, see what the
        Numeric range dialog adds to the model, and the 1,000-value limit.
      </>,
      <>
        New page:{" "}
        <Link href="/docs/dax/rand-randbetween">RAND &amp; RANDBETWEEN</Link>.
        Click a slicer, open the page or refresh, and see which random values
        get drawn again: a measure on every query, a calculated column only at
        refresh.
      </>,
      <>
        New post:{" "}
        <Link href="/blog/power-query-best-practices">
          Power Query Best Practices: Microsoft&apos;s 12 Rules
        </Link>
        , with the M you probably have and the M to write instead, from the
        right connector and filtering early to future-proofing and custom
        functions.
      </>,
      <>
        New post:{" "}
        <Link href="/blog/dax-best-practices">
          DAX Best Practices: Microsoft&apos;s 8 Rules
        </Link>
        . Pick a rule and flip between the formula you probably have and the one
        Microsoft recommends, with the reason in Microsoft&apos;s words, plus
        where KEEPFILTERS fits in.
      </>,
      <>
        New post:{" "}
        <Link href="/blog/power-query-custom-column-vs-dax-calculated-column">
          Power Query Custom Column vs DAX Calculated Column
        </Link>
        . Pick a column (line total, segment, rank, org-chart path) and see
        where it belongs, following Microsoft&apos;s guidance to prefer Power
        Query whenever the formula doesn&apos;t need the model.
      </>,
      <>
        New post:{" "}
        <Link href="/blog/lookupvalue-vs-related">
          LOOKUPVALUE vs RELATED: Which One to Use
        </Link>
        . Answer two questions (where the formula is, and whether there&apos;s a
        relationship) and get the function, the reason and the DAX, including
        the cases where neither is the answer.
      </>,
    ],
  },
  {
    date: "2026-12-29",
    entries: [
      <>
        New Power Query page:{" "}
        <Link href="/docs/power-query/record-field">
          Record.Field &amp; Record.FieldNames
        </Link>
        , for reading columns by a name held in text, with a playground for
        missing and wrong-case fields. Plus{" "}
        <Link href="/docs/power-query/merge-queries#tablejoin-the-flat-alternative">
          Table.Join vs Merge Queries
        </Link>{" "}
        (it defaults to an inner join) and{" "}
        <Link href="/docs/power-query/editor#column-profiling-is-based-on-1000-rows">
          column profiling and Table.Profile
        </Link>
        .
      </>,
      <>
        New Power Query page:{" "}
        <Link href="/docs/power-query/list-sum-max-count">
          List.Sum, List.Max &amp; List.Count
        </Link>
        . Click cells to see why [Q1] + [Q2] goes null when one quarter is empty
        and List.Sum doesn&apos;t, plus what each aggregate returns for an empty
        list. New sections on{" "}
        <Link href="/docs/power-query/table-selectcolumns#tablereordercolumns-the-same-option-for-column-order">
          Table.ReorderColumns
        </Link>{" "}
        and{" "}
        <Link href="/docs/power-query/table-addcolumn#tableduplicatecolumn-a-copy-to-change">
          Table.DuplicateColumn
        </Link>
        .
      </>,
      <>
        New Power Query pages:{" "}
        <Link href="/docs/power-query/table-promoteheaders-filldown">
          Table.PromoteHeaders &amp; Table.FillDown
        </Link>{" "}
        for cleaning report-style exports (step through it, and see why Fill
        Down ignores empty text), and{" "}
        <Link href="/docs/power-query/table-expandrecordcolumn">
          Table.ExpandRecordColumn &amp; Table.ExpandListColumn
        </Link>{" "}
        for nested JSON, including how expanding a list double-counts totals.
        Plus{" "}
        <Link href="/docs/power-query/date-functions#start-and-end-of-a-month-quarter-or-week">
          Date.StartOfMonth and Date.EndOfMonth
        </Link>
        .
      </>,
    ],
  },
  {
    date: "2026-12-28",
    entries: [
      <>
        New Power Query guide:{" "}
        <Link href="/docs/power-query/combine-files-from-folder">
          Combine Files from a Folder
        </Link>{" "}
        with Folder.Files and SharePoint.Files. Toggle a new column, a renamed
        column and a stray file to see why Combine Files can drop data without
        an error, and a hand-written version that keeps new columns.
      </>,
      <>
        New: the{" "}
        <Link href="/m-functions">Power Query M Function Reference</Link>.
        Search 69 M functions by name or by what you&apos;re trying to do, from
        Table.SelectRows and Table.Group to Text.Split and List.Generate, each
        linking to the page or section that explains it.
      </>,
    ],
  },
  {
    date: "2026-12-27",
    entries: [
      <>
        New sections:{" "}
        <Link href="/docs/dax/len-value#datevalue-text-to-date">
          DATEVALUE and CONVERT
        </Link>
        , including why the same text can be two different dates, and{" "}
        <Link href="/docs/dax/mod-abs-power-sqrt#multiplying-down-a-table-productx">
          PRODUCTX
        </Link>{" "}
        for chained growth rates and the reliability of parts in series.
      </>,
    ],
  },
  {
    date: "2026-12-26",
    entries: [
      <>
        New DAX page:{" "}
        <Link href="/docs/dax/firstdate-startofmonth">
          FIRSTDATE &amp; STARTOFMONTH
        </Link>
        . Plus new sections on{" "}
        <Link href="/docs/dax/totalytd-datesytd">DATESMTD and DATESQTD</Link>,{" "}
        <Link href="/docs/dax/isinscope-hasonevalue">HASONEFILTER</Link>, and{" "}
        <Link href="/docs/dax/iferror">ISERROR and ISNUMBER</Link>. The function
        reference now lists 160 functions.
      </>,
      <>
        New DAX page:{" "}
        <Link href="/docs/dax/mod-abs-power-sqrt">
          MOD, ABS, POWER &amp; SQRT
        </Link>
        , with forecast error (MAPE), compound growth (CAGR), and
        root-sum-square tolerance stacks. The{" "}
        <Link href="/docs/dax-patterns/parent-child-hierarchies">
          parent-child hierarchy pattern
        </Link>{" "}
        now covers PATHITEMREVERSE and PATHCONTAINS, including RLS where
        managers see their whole team.
      </>,
      <>
        New guide:{" "}
        <Link href="/docs/power-bi-service/power-automate">
          Power BI and Power Automate
        </Link>
        . The Power Automate visual, data alerts that trigger flows, refreshing
        a model when its dataflow finishes, and exporting reports from a flow.
      </>,
      <>
        New:{" "}
        <Link href="/interview-questions">Power BI interview questions</Link>.
        36 questions on fundamentals, Power Query, modeling, DAX, the service,
        and troubleshooting scenarios, each with a model answer, what a strong
        answer adds, and a practice mode that hides the answers.
      </>,
    ],
  },
  {
    date: "2026-12-25",
    entries: [
      <>
        New:{" "}
        <Link href="/blog/power-bi-report-slow">
          Why Is My Power BI Report So Slow?
        </Link>
        , with a two-question triage that points to the slow layer (a measure,
        the source, drawing, too many visuals, refresh, or model size) and its
        fix. The <Link href="/health-check">Model Health Check</Link> also
        gained a Copy summary button for pull requests and Slack.
      </>,
    ],
  },
  {
    date: "2026-12-24",
    entries: [
      <>
        New: the{" "}
        <Link href="/docs/getting-started/learning-roadmap">
          Power BI Learning Roadmap
        </Link>
        . Six stages from a first report to Fabric, each with pages to read,
        something to build, and a checklist, and where PL-300 and DP-600 fit.
      </>,
      <>
        New guide:{" "}
        <Link href="/docs/governance/lineage-impact-analysis">
          Lineage View and Impact Analysis
        </Link>
        , with a diagram that shows what lineage view misses in other
        workspaces. Plus a new section on the{" "}
        <Link href="/docs/fabric/data-warehouse#the-visual-query-editor">
          visual query editor
        </Link>
        . The <Link href="/dp-600">DP-600 study guide</Link> now links every one
        of its 41 skills.
      </>,
      <>
        Two more interactive diagrams: step through three refreshes on{" "}
        <Link href="/docs/power-bi-service/incremental-refresh">
          Incremental Refresh
        </Link>{" "}
        to see which partitions load, and compare what a .pbix, .pbit, .pbids,
        and shared model carry on{" "}
        <Link href="/docs/governance/templates-and-pbids">
          Templates and Data Source Files
        </Link>
        .
      </>,
      <>
        New interactive diagrams: flip the capacity&apos;s XMLA setting on the{" "}
        <Link href="/docs/power-bi-service/xmla-endpoint">XMLA Endpoint</Link>{" "}
        page to see which actions open up, and follow one model from publish to
        refresh on the{" "}
        <Link href="/docs/power-bi-service/large-semantic-models">
          Large Semantic Model Storage Format
        </Link>{" "}
        page.
      </>,
      <>
        New guide:{" "}
        <Link href="/docs/fabric/eventhouse-kql">
          Eventhouse and KQL for Power BI Users
        </Link>
        , with a diagram that follows one table through each step of a KQL
        query, plus Import vs. DirectQuery and OneLake availability.
      </>,
      <>
        New guide:{" "}
        <Link href="/docs/power-bi-service/xmla-endpoint">XMLA Endpoint</Link>.
        Connect SSMS, DAX Studio, Tabular Editor, and PowerShell to a published
        model, with the permissions, read-write setting, partition refresh, and
        the .pbix you can&apos;t download after a write.
      </>,
      <>
        New guides:{" "}
        <Link href="/docs/governance/templates-and-pbids">
          Templates (.pbit) and Data Source Files (.pbids)
        </Link>{" "}
        and{" "}
        <Link href="/docs/power-bi-service/large-semantic-models">
          Large Semantic Model Storage Format
        </Link>
        . Both are linked from the DP-600 study guide.
      </>,
      <>
        New: the <Link href="/dp-600">DP-600 study guide</Link> for the Fabric
        Analytics Engineer exam. Every skill in Microsoft&apos;s outline is
        mapped to the page that teaches it, with 12 scenario practice questions
        on security, Git, lakehouses and warehouses, incremental refresh, and
        Direct Lake.
      </>,
    ],
  },
  {
    date: "2026-12-23",
    entries: [
      <>
        New guide:{" "}
        <Link href="/docs/governance/power-bi-projects-git">
          Power BI Projects (PBIP) &amp; Git
        </Link>
        . Save a report as readable TMDL and PBIR files, review model changes
        with git diff, and connect a Fabric workspace to Azure DevOps or GitHub.
      </>,
      <>
        New guide:{" "}
        <Link href="/docs/modeling/external-tools">External Tools</Link>. DAX
        Studio&apos;s Server Timings and View Metrics, Tabular Editor for bulk
        edits, and Microsoft&apos;s Best Practice Analyzer rules.
      </>,
      <>
        New guides:{" "}
        <Link href="/docs/power-bi-service/paginated-reports">
          Paginated Reports
        </Link>{" "}
        (when a report needs pages, Report Builder, licensing, and exports) and{" "}
        <Link href="/docs/power-bi-service/analyze-in-excel">
          Analyze in Excel
        </Link>{" "}
        (live PivotTables, Build permission, and why only measures go in
        Values).
      </>,
      <>
        New: a{" "}
        <Link href="/docs/getting-started/glossary">Power BI Glossary</Link>{" "}
        with plain-English definitions of about 60 terms, each linked to the
        page that covers it.
      </>,
    ],
  },
  {
    date: "2026-12-20",
    entries: [
      <>
        New guides:{" "}
        <Link href="/docs/power-bi-service/incremental-refresh">
          Incremental Refresh
        </Link>{" "}
        (RangeStart and RangeEnd, the refresh policy, and the filter that loads
        rows twice) and{" "}
        <Link href="/docs/visuals/performance-analyzer">
          Performance Analyzer
        </Link>{" "}
        (which visual is slow, and whether it&apos;s the DAX, the drawing, or
        waiting its turn).
      </>,
      <>
        Two new DAX patterns:{" "}
        <Link href="/docs/dax-patterns/week-calculations">
          Week-Based Calculations
        </Link>{" "}
        (previous week, week to date, and the same week last year, since classic
        time intelligence has no week interval) and{" "}
        <Link href="/docs/dax-patterns/related-distinct-count">
          Related Distinct Count
        </Link>{" "}
        (how many categories actually sold, not how many exist).
      </>,
      <>
        New DAX pattern:{" "}
        <Link href="/docs/dax-patterns/transition-matrix">
          Transition Matrix
        </Link>
        , showing where last month&apos;s High, Medium, and Low customers ended
        up. New function page:{" "}
        <Link href="/docs/dax/groupby">GROUPBY &amp; CURRENTGROUP</Link>.
      </>,
    ],
  },
  {
    date: "2026-12-19",
    entries: [
      <>
        New DAX pages:{" "}
        <Link href="/docs/dax/sum-average-min-max">
          SUM, AVERAGE, MIN &amp; MAX
        </Link>{" "}
        (blanks skipped, zeros counted, and COUNTBLANK never returning 0),{" "}
        <Link href="/docs/dax/len-value">LEN &amp; VALUE</Link>, and{" "}
        <Link href="/docs/dax/isempty-contains">ISEMPTY &amp; CONTAINS</Link>.
        The DAX Function Reference now lists 138 functions.
      </>,
      <>
        New DAX pattern:{" "}
        <Link href="/docs/dax-patterns/basket-analysis">Basket Analysis</Link>.
        Which products are bought together, with orders-with-both, support,
        confidence, and lift from a disconnected product slicer.
      </>,
    ],
  },
  {
    date: "2026-12-18",
    entries: [
      <>
        Six new DAX function pages:{" "}
        <Link href="/docs/dax/rank-rownumber-index">
          RANK, ROWNUMBER &amp; INDEX
        </Link>
        ,{" "}
        <Link href="/docs/dax/median-percentile">MEDIAN &amp; PERCENTILE</Link>,{" "}
        <Link href="/docs/dax/crossjoin-generate">
          CROSSJOIN &amp; GENERATE
        </Link>
        ,{" "}
        <Link href="/docs/dax/userprincipalname">
          USERPRINCIPALNAME &amp; USERNAME
        </Link>
        , <Link href="/docs/dax/datatable">DATATABLE</Link>, and{" "}
        <Link href="/docs/dax/stdev">STDEV</Link>, each with a see-it-work
        example. The <Link href="/dax-functions">DAX Function Reference</Link>{" "}
        now lists 122 functions.
      </>,
      <>
        Three more: <Link href="/docs/dax/datesbetween">DATESBETWEEN</Link>,{" "}
        <Link href="/docs/dax/previousmonth">
          PREVIOUSMONTH &amp; PREVIOUSYEAR
        </Link>{" "}
        (and why a quarter row shows only December), and{" "}
        <Link href="/docs/dax/and-or-not-in">AND, OR, NOT &amp; IN</Link>. The
        reference is now at 131 functions.
      </>,
    ],
  },
  {
    date: "2026-12-17",
    entries: [
      <>
        New DAX pattern:{" "}
        <Link href="/docs/dax-patterns/currency-conversion">
          Currency Conversion
        </Link>
        . Convert each month and currency at its own rate, at refresh or in a
        measure, catch months with a missing rate before they quietly shrink the
        total, and never add euros to pounds.
      </>,
    ],
  },
  {
    date: "2026-12-15",
    entries: [
      <>
        Two more patterns:{" "}
        <Link href="/docs/dax-patterns/like-for-like">
          Like-for-Like Comparison
        </Link>{" "}
        (5.3% growth in total, 3.9% from the stores open both years) and{" "}
        <Link href="/docs/dax-patterns/parent-child-hierarchies">
          Parent-Child Hierarchies
        </Link>
        , flattening a spacecraft work breakdown structure with PATH so a matrix
        can roll it up.
      </>,
      <>
        Two new DAX patterns, each with a worked example:{" "}
        <Link href="/docs/dax-patterns/dynamic-segmentation">
          Dynamic Segmentation
        </Link>{" "}
        (customers banded by sales, re-banded by the slicers) and{" "}
        <Link href="/docs/dax-patterns/new-returning-customers">
          New vs. Returning Customers
        </Link>{" "}
        (and why returning customers never add up across months).
      </>,
    ],
  },
  {
    date: "2026-12-14",
    entries: [
      <>
        Four more DAX pages, each with a worked example:{" "}
        <Link href="/docs/dax/networkdays">NETWORKDAYS</Link>,{" "}
        <Link href="/docs/dax/date-parts">
          YEAR, MONTH, WEEKDAY &amp; WEEKNUM
        </Link>{" "}
        (January 1, 2027 is ISO week 53),{" "}
        <Link href="/docs/dax/round">ROUND and friends</Link> (DAX rounds 2.5 to
        3; Power Query rounds it to 2), and{" "}
        <Link href="/docs/dax/substitute-replace">
          SUBSTITUTE &amp; REPLACE
        </Link>
        . Every DAX function page now has a see-it-work example.
      </>,
      <>
        Three time intelligence functions in depth:{" "}
        <Link href="/docs/dax/sameperiodlastyear">SAMEPERIODLASTYEAR</Link> (YoY
        %, and the year that isn&apos;t over yet),{" "}
        <Link href="/docs/dax/totalytd-datesytd">TOTALYTD &amp; DATESYTD</Link>{" "}
        (fiscal years, last year&apos;s YTD, and YTD running flat to December),
        and <Link href="/docs/dax/datesinperiod">DATESINPERIOD</Link> (rolling
        12 months and the incomplete first year). The{" "}
        <Link href="/dax-functions">DAX Function Reference</Link> now links to
        them.
      </>,
    ],
  },
  {
    date: "2026-12-13",
    entries: [
      <>
        New: the <Link href="/dax-functions">DAX Function Reference</Link>.
        Search every DAX function PBIDocs explains by name or by what it does,
        browse by category, and see each one&apos;s syntax at a glance; every
        card links to the page or section that explains it. It&apos;s in the
        header as Functions. Search for one we haven&apos;t written up yet, and
        you can request it.
      </>,
    ],
  },
  {
    date: "2026-12-12",
    entries: [
      <>
        New error guide:{" "}
        <Link href="/blog/not-enough-elements-in-enumeration-error">
          There Weren&apos;t Enough Elements in the Enumeration
        </Link>
        , the opposite of the &quot;too many elements&quot; error: an empty
        folder behind Combine Files, a renamed file, or a {"{0}"} on a table
        that&apos;s now empty, and the {"{0}?"} that makes a query survive it.
        DAX and Power Query docs pages now say which language they cover in
        their search titles.
      </>,
      <>
        Three more DAX pages:{" "}
        <Link href="/docs/dax/window-offset">WINDOW &amp; OFFSET</Link>{" "}
        (previous month and moving averages on any sorted column),{" "}
        <Link href="/docs/dax/containsstring-search-find">
          CONTAINSSTRING, SEARCH &amp; FIND
        </Link>{" "}
        (case, wildcards, and the not-found value that keeps SEARCH from
        erroring), and{" "}
        <Link href="/docs/dax/maxx-minx-averagex">
          MAXX, MINX &amp; AVERAGEX
        </Link>{" "}
        (the best month, and average per customer vs. average per row).
      </>,
      <>
        Four more DAX function pages:{" "}
        <Link href="/docs/dax/generateseries">GENERATESERIES</Link> (what-if
        parameters and generated axes),{" "}
        <Link href="/docs/dax/isinscope-hasonevalue">
          ISINSCOPE, HASONEVALUE &amp; ISFILTERED
        </Link>{" "}
        (and why HASONEVALUE mistakes the total row for a detail row when one
        item is selected), <Link href="/docs/dax/coalesce">COALESCE</Link>, and{" "}
        <Link href="/docs/dax/eomonth">EOMONTH</Link>.
      </>,
    ],
  },
  {
    date: "2026-12-11",
    entries: [
      <>
        Four new DAX function pages: <Link href="/docs/dax/format">FORMAT</Link>{" "}
        (and why it breaks sorting and blank rows),{" "}
        <Link href="/docs/dax/concatenatex">CONCATENATEX</Link> (titles that
        list the selection), <Link href="/docs/dax/treatas">TREATAS</Link>{" "}
        (budgets at a different grain, without a relationship), and{" "}
        <Link href="/docs/dax/summarizecolumns">SUMMARIZECOLUMNS</Link> (the
        function behind every visual&apos;s query). Also: structured data on
        every docs and tool page.
      </>,
      <>
        Two M errors you hit while editing queries.{" "}
        <Link href="/blog/m-syntax-error-token-comma-expected">
          Token Comma Expected
        </Link>
        : missing and extra commas, unclosed quotes, and the DAX pasted into the
        Advanced Editor behind Token Eof expected.{" "}
        <Link href="/blog/import-matches-no-exports-error">
          The Import Matches No Exports
        </Link>
        : a misspelled or wrongly capitalized function, a renamed query, a
        column without brackets, or a function the host doesn&apos;t have.
      </>,
      <>
        New error guide:{" "}
        <Link href="/blog/web-contents-failed-to-get-contents-error">
          Web.Contents Failed to Get Contents
        </Link>
        . The status code in brackets says where to look: 404 the URL (usually a
        SharePoint browser link instead of the file&apos;s path), 401 and 403
        the sign-in, including &quot;Access to the resource is forbidden&quot;,
        429 the number of calls. Plus how to read the status yourself with
        ManualStatusHandling.
      </>,
    ],
  },
  {
    date: "2026-12-10",
    entries: [
      <>
        Two diagrams for the Power BI service.{" "}
        <Link href="/docs/power-bi-service/workspaces#apps">Workspaces</Link>{" "}
        shows why readers belong in an app, not the workspace: Viewers see every
        draft.{" "}
        <Link href="/docs/power-bi-service/dataflows#dataflows-have-their-own-refresh-schedule">
          Dataflows
        </Link>{" "}
        has a slider for the refresh race, where a model that refreshes before
        its dataflow finishes quietly loads yesterday&apos;s data.
      </>,
    ],
  },
  {
    date: "2026-12-07",
    entries: [
      <>
        Three more interactive diagrams.{" "}
        <Link href="/docs/modeling/composite-models#relationships-across-sources">
          Composite Models
        </Link>
        : source groups, limited relationships, and the budget line that
        vanishes without a blank row.{" "}
        <Link href="/docs/fabric/direct-lake#reframing-instead-of-refresh">
          Direct Lake
        </Link>
        : framing, on-demand columns, and a model one version behind until it
        reframes.{" "}
        <Link href="/docs/dax/visual-calculations#the-example">
          Visual Calculations
        </Link>
        : pick a function and a month to see which rows it reads.
      </>,
      <>
        Three interactive diagrams for report building.{" "}
        <Link href="/docs/modeling/calculation-groups#selectedmeasure-the-placeholder">
          Calculation Groups
        </Link>
        : click any measure-by-item cell to see the DAX that actually runs.{" "}
        <Link href="/docs/visuals/drillthrough#keep-all-filters">
          Drillthrough
        </Link>
        : which visuals offer the menu, and what Keep all filters passes along.{" "}
        <Link href="/docs/visuals/tooltips">Report Page Tooltips</Link>: a
        working tooltip next to the two ways they break.
      </>,
      <>
        Three more diagrams.{" "}
        <Link href="/docs/power-bi-service/sharing-and-permissions#build-is-not-a-security-boundary">
          Sharing &amp; Permissions
        </Link>{" "}
        shows six kinds of people with the permissions each ends up with, and
        why row-level security filters a Viewer but not a Contributor.{" "}
        <Link href="/docs/dax-patterns/semi-additive#the-example-data">
          Semi-Additive Measures
        </Link>{" "}
        puts SUM, LASTDATE, the last snapshot, and the average on one March
        timeline.{" "}
        <Link href="/docs/power-query/reference-vs-duplicate">
          Reference vs. Duplicate
        </Link>{" "}
        follows one fix through both.
      </>,
    ],
  },
  {
    date: "2026-12-06",
    entries: [
      <>
        Three new diagrams.{" "}
        <Link href="/docs/modeling/model-size#how-import-data-is-stored">
          Reduce Model Size
        </Link>{" "}
        shows a Sales table column by column, before and after the fixes.{" "}
        <Link href="/docs/governance/gateway-refresh#which-sources-need-a-gateway">
          Gateway &amp; Refresh
        </Link>{" "}
        has a new section on which sources need a gateway, including the
        synced-OneDrive trap.{" "}
        <Link href="/docs/modeling/auto-date-time#what-it-creates">
          Auto Date/Time
        </Link>{" "}
        shows the hidden calendar each date column gets, and what one
        placeholder date does to it.
      </>,
      <>
        Two more refresh errors for larger models.{" "}
        <Link href="/blog/gateway-uncompressed-data-exceeded-limit-error">
          Uncompressed Data Has Exceeded Limit
        </Link>{" "}
        explains the 10 GB shared-capacity limit and why a small .pbix can hit
        it.{" "}
        <Link href="/blog/resource-governing-not-enough-memory-refresh-error">
          Resource Governing: Not Enough Memory
        </Link>{" "}
        reads the numbers in the message and explains why a refresh needs more
        than double the model&apos;s size.
      </>,
      <>
        Two refresh error guides for the{" "}
        <Link href="/errors">error finder</Link>&apos;s thinnest area.{" "}
        <Link href="/blog/data-source-timed-out-refresh-error">
          Its Data Source Timed Out
        </Link>{" "}
        tells a connector&apos;s command timeout from the service&apos;s
        two-hour limit and a busy source by when the refresh failed.{" "}
        <Link href="/blog/database-exceeds-maximum-size-limit-error">
          Database Exceeds the Maximum Size Limit
        </Link>{" "}
        reads the 1 GB limit out of the message and finds the columns taking the
        space.
      </>,
    ],
  },
  {
    date: "2026-12-03",
    entries: [
      <>
        New: <Link href="/errors">Power BI Error Messages</Link>, one page for
        every error guide on the site. Paste the message you got and go straight
        to the matching guide, or browse them by where they appear: DAX
        formulas, Power Query, refresh and the service, and the model and
        visuals. It&apos;s in the More menu and the footer.
      </>,
      <>
        Two more error guides.{" "}
        <Link href="/blog/value-cannot-be-determined-no-current-row-error">
          The Value Cannot Be Determined, No Current Row
        </Link>{" "}
        reads the message&apos;s missing table name as the clue: a measure that
        doesn&apos;t exist, or a bare column used like a measure, with how it
        differs from its two lookalike errors.{" "}
        <Link href="/blog/external-table-not-in-expected-format-error">
          External Table Is Not in the Expected Format
        </Link>{" "}
        covers HTML and text exports named .xls, badly written and protected
        workbooks, and finding the one bad file in a folder.
      </>,
      <>
        New error guide:{" "}
        <Link href="/blog/cyclic-reference-power-query-error">
          A Cyclic Reference Was Encountered During Evaluation
        </Link>
        . The query that uses its own name inside a custom column, the step that
        points at itself, and two queries that merge each other, with how to
        find the loop in Query Dependencies.
      </>,
      <>
        New error guide:{" "}
        <Link href="/blog/could-not-find-file-error">
          DataSource.Error: Could Not Find File
        </Link>
        . Five causes, from a moved file and another person&apos;s C: drive to a
        synced OneDrive path the service can&apos;t see, a mapped drive the
        gateway can&apos;t see, and Excel&apos;s temporary lock files in a
        folder source, with a parameter for the path so the next move is a
        one-line change.
      </>,
      <>
        New error guide:{" "}
        <Link href="/blog/column-of-the-table-wasnt-found-error">
          The Column of the Table Wasn&apos;t Found
        </Link>
        . Why the automatic Changed Type step breaks when a source column is
        renamed, three other causes, when MissingField.Ignore helps and when it
        hides the problem, and the refresh-time version, &quot;column does not
        exist in the rowset&quot;.{" "}
        <Link href="/docs/power-query/table-transformcolumntypes">
          Table.TransformColumnTypes
        </Link>{" "}
        now covers the record form of its third argument, with MissingField.
      </>,
    ],
  },
  {
    date: "2026-12-02",
    entries: [
      <>
        New tool: <Link href="/tools/fracas-backlog">FRACAS Backlog</Link>.
        Paste failure reports with opened and closed dates for opened against
        closed by month, the open backlog line, aging buckets, the oldest open
        reports, mean time to close beside the age of what&apos;s still open,
        and the DAX, optionally for relevant reports only.
      </>,
      <>
        New: the <Link href="/docs/dax-patterns/fracas">FRACAS</Link> pattern
        for failure reports. Count reports open at any date with the
        events-in-progress pattern, chart opened against closed with
        USERELATIONSHIP, bucket open reports by age, and keep mean time to close
        honest by showing the open backlog beside it. The example backlog grows
        from 2 to 5 reports after closures stop in September.
      </>,
      <>
        New:{" "}
        <Link href="/tutorials/build-a-reliability-growth-dashboard">
          Build a Reliability Growth Dashboard
        </Link>
        . A 2,000-hour test-fix-test program in DAX: score failures as relevant
        or not, fit Crow-AMSAA β, compare instantaneous MTBF with the
        requirement, chart the growth curve with its projection, and refit at
        each test review. Between the third and fourth reviews, the projected
        finish moves from 2,106 to 2,773 test hours.
      </>,
    ],
  },
  {
    date: "2026-12-01",
    entries: [
      <>
        New tool: the{" "}
        <Link href="/tools/reliability-growth-calculator">
          Reliability Growth Calculator
        </Link>
        . Paste the test hours at each failure for the Crow-AMSAA β,
        instantaneous and cumulative MTBF, the test hours left to your MTBF
        requirement, a growth curve with the projection, and the DAX with your
        own numbers.
      </>,
      <>
        New: the{" "}
        <Link href="/docs/dax-patterns/reliability-growth">
          Reliability Growth (Crow-AMSAA)
        </Link>{" "}
        pattern, for designs in test-fix-test. Fit β and λ by maximum likelihood
        in DAX, compare instantaneous MTBF (the design as it stands) with
        cumulative MTBF (the whole test, averaged), and project the test hours
        left to reach an MTBF requirement. In the example, cumulative MTBF of
        133 hours looks like half the 250-hour requirement; the design is
        actually at 220 hours and about 770 test hours away.
      </>,
    ],
  },
  {
    date: "2026-11-30",
    entries: [
      <>
        New tool: the{" "}
        <Link href="/tools/tpm-margin-calculator">TPM Margin Calculator</Link>.
        Paste a mass or power budget, one row per item per report, and get
        predicted value with a growth allowance by maturity, margin against a
        planned profile, green/amber/red status for every report, each item
        against its allocation, and the DAX with your own limit and allowances.
        It flags reports that leave items out, since a missing row quietly
        shrinks the total.
      </>,
    ],
  },
  {
    date: "2026-11-29",
    entries: [
      <>
        New:{" "}
        <Link href="/tutorials/build-a-tpm-mass-budget-dashboard">
          Build a TPM Mass Budget Dashboard
        </Link>{" "}
        and the{" "}
        <Link href="/docs/dax-patterns/tpm-margin">
          Technical Performance Measures
        </Link>{" "}
        pattern. Track a spacecraft&apos;s mass against its launch limit:
        current best estimates plus a growth allowance by design maturity,
        margin against a planned profile, green/amber/red status, and subsystem
        allocations. The example program never exceeds its limit, yet runs amber
        from PDR to CDR, and its system margin hides two subsystems over their
        allocations.
      </>,
      <>
        <Link href="/docs/visuals/bookmarks#bookmark-options">Bookmarks</Link>{" "}
        gets a diagram of the most common bookmark bug: a show/hide toggle saved
        with Data on resets the reader&apos;s slicers every time it&apos;s
        clicked. The options table now lists everything Data, Display, and
        Current page save, plus Selected visuals, and two update traps:
        Selection-pane changes that revert, and a new slicer that gets cleared.
        Every docs page that needed a diagram now has one.
      </>,
      <>
        The site&apos;s first screenshots, from current Power BI Desktop: the{" "}
        <Link href="/docs/visuals/bookmarks#creating-a-bookmark">
          Bookmarks pane
        </Link>
        , and a bookmark&apos;s More options menu, which shows that Data,
        Display, and Current page are all ticked by default.
      </>,
    ],
  },
  {
    date: "2026-11-28",
    entries: [
      <>
        <Link href="/docs/power-bi-service/deployment-pipelines#deployment-rules">
          Deployment Pipelines
        </Link>{" "}
        gets a diagram of what a deployment copies, what a rule overrides, and
        what never moves (data, credentials, refresh schedule, RLS role members,
        the app). The page also now says pipelines allow 2 to 10 stages, and
        that a rule only takes effect at the next deployment.
      </>,
      <>
        <Link href="/docs/visuals/slicers#when-a-slicer-doesnt-filter-a-visual">
          Slicers
        </Link>{" "}
        gets a new section and diagram for &quot;my slicer doesn&apos;t filter
        that visual&quot;: one slicer, five visuals, and the reason each one is
        or isn&apos;t filtered (edit interactions, relationship direction, ALL
        in the measure, and a synced slicer hidden on another page).
      </>,
    ],
  },
  {
    date: "2026-11-27",
    entries: [
      <>
        <Link href="/docs/power-bi-service/refresh#refresh-failures">
          Refresh
        </Link>{" "}
        gets a diagram of the six stages a scheduled refresh runs through, from
        the schedule firing to the time limit, each with the exact error it
        produces and a link to the fix. Also: what happens after a failure, and
        why four in a row switch the schedule off.
      </>,
    ],
  },
  {
    date: "2026-11-24",
    entries: [
      <>
        The{" "}
        <Link href="/blog/systems-engineering-dax-patterns-cheat-sheet">
          Systems &amp; Program Engineering DAX Patterns Cheat Sheet
        </Link>{" "}
        gets an Earned Schedule section and a row in its decision table, and{" "}
        <Link href="/dax-practice#date-minus-date">DAX practice</Link> has a new
        fix-the-bug exercise: why subtracting two dates shows a date in 1901
        instead of a number of days.
      </>,
      <>
        <Link href="/docs/dax-patterns/totals#comparing-the-patterns">
          Totals
        </Link>{" "}
        gets a diagram: four totals side by side under a Region slicer, showing
        which filters each one keeps. ALL(FactSales) drops the slicer too, and
        ALLEXCEPT only keeps a Category filter if Category is actually in the
        visual, which the page now says explicitly.
      </>,
    ],
  },
  {
    date: "2026-11-22",
    entries: [
      <>
        New:{" "}
        <Link href="/docs/dax-patterns/earned-schedule">Earned Schedule</Link>,
        the time-based extension of earned value. One DAX measure finds the date
        your baseline planned to reach today&apos;s EV; from it come SPI(t),
        schedule variance in days, and a forecast finish date, which keep
        reporting a delay after money-based SPI has drifted back to 1.0. The{" "}
        <Link href="/tutorials/build-an-evm-dashboard#step-6-add-earned-schedule">
          EVM dashboard tutorial
        </Link>{" "}
        gains a Step 6 (its program is 41 days behind, heading for November 2),
        and the <Link href="/tools/evm-calculator">EVM Calculator</Link> now
        takes a cumulative PV baseline and status date and works out Earned
        Schedule for you. The pattern page also explains how an Earned Schedule
        forecast and a Monte Carlo P80 differ, and the{" "}
        <Link href="/tools/schedule-risk-simulator">
          Schedule Risk Simulator
        </Link>{" "}
        shows how to check one against the other.
      </>,
      <>
        Accuracy review of all 11 tutorials, the last part of the site-wide
        review. Six were corrected so they match the fixed docs: the{" "}
        <Link href="/tutorials/build-a-requirements-traceability-matrix">
          traceability matrix
        </Link>{" "}
        now explains why the Priority slicer doesn&apos;t move Pass Rate (and
        the one-line fix), the{" "}
        <Link href="/tutorials/build-a-fabric-lakehouse-dashboard">
          Fabric Lakehouse
        </Link>{" "}
        tutorial reflects automatic reframing, and the{" "}
        <Link href="/tutorials/build-a-sales-analysis-report">
          sales report
        </Link>{" "}
        tutorial no longer repeats the divide-by-zero myth or overstates what an
        unmarked date table breaks. EVM and reliability tutorials got the same
        SPI and MTTR corrections as their pattern pages.
      </>,
    ],
  },
  {
    date: "2026-11-21",
    entries: [
      <>
        Accuracy review of the visuals, Fabric, governance, AI, getting-started,
        Service, and modeling pages (20 corrected). Biggest fixes:{" "}
        <Link href="/docs/modeling/bridge-tables">bridge tables</Link> need the
        bridge-to-dimension relationship set to Both, and per-row totals adding
        up to more than the grand total is expected, not double-counting;{" "}
        <Link href="/docs/fabric/capacity">Fabric capacity</Link> throttles
        interactive requests first, and F SKUs don&apos;t autoscale;{" "}
        <Link href="/docs/fabric/direct-lake">Direct Lake</Link> reframes
        automatically by default; Free users can view capacity content only on
        F64 or larger (
        <Link href="/docs/getting-started/power-bi-overview">
          Power BI Overview
        </Link>
        ); and Q&amp;A is retiring in December 2026. Also: cross-source
        relationships in composite models are limited relationships, a theme
        file has to be re-imported to update a report, and Report Server needs
        its own Desktop build.
      </>,
      <>
        Accuracy review of the remaining DAX function and DAX pattern pages (32
        pages, 10 corrected). Fixed formulas that would fail or mislead:{" "}
        <Link href="/docs/dax-patterns/running-total">Running Total</Link>
        &apos;s within-year version referenced a column FILTER couldn&apos;t
        see, and its by-rank version showed each product&apos;s own sales;{" "}
        <Link href="/docs/dax/crossfilter">CROSSFILTER</Link>&apos;s direction
        is <code>ONEWAY</code>, not ONEDIRECTION; and{" "}
        <Link href="/docs/dax/today-now">TODAY() - a date</Link> gives a
        date/time, not a day count. Also: DAX{" "}
        <Link href="/docs/dax/union">UNION</Link> keeps duplicates,
        USERELATIONSHIP can&apos;t be used on a table with RLS, plain division
        by zero returns Infinity on the Totals page too, and clearer notes on
        SPI, MTTR, EARLIER, and DATEDIFF.
      </>,
      <>
        Accuracy review of the Power Query docs (45 pages, 20 corrected). The
        biggest fix:{" "}
        <Link href="/docs/power-query/number-functions">Number.Round</Link>{" "}
        breaks ties to even by default, so <code>Number.Round(2.5)</code> is 2,
        and <code>Number.RoundUp(-2.1)</code> is -2, not -3 as in Excel; the
        page and its live example were rewritten, and now include{" "}
        <code>Number.RoundAwayFromZero</code>. Also corrected:{" "}
        <Link href="/docs/power-query/text-split-combine">Text.Combine</Link>{" "}
        skips nulls rather than erroring,{" "}
        <Link href="/docs/power-query/json-document">Table.FromRecords</Link>{" "}
        errors on a missing field unless you pass{" "}
        <code>MissingField.UseNull</code>,{" "}
        <Link href="/docs/power-query/table-pivot-unpivot">Table.Pivot</Link>{" "}
        with duplicates and no aggregation raises an error, a renamed sheet
        raises &quot;key didn&apos;t match any rows&quot; in{" "}
        <Link href="/docs/power-query/excel-workbook">Excel.Workbook</Link>, and
        a sort before{" "}
        <Link href="/docs/power-query/table-distinct">Table.Distinct</Link>{" "}
        needs Table.Buffer. Smaller fixes to Web.Contents, List.Generate, dates,
        merges, query folding, Sql.Database, and the Editor.
      </>,
    ],
  },
  {
    date: "2026-11-20",
    entries: [
      <>
        Accuracy review of the core docs, part 2: 29 DAX function pages. The
        biggest correction: dividing by zero with <code>/</code> doesn&apos;t
        raise an error in DAX, it returns Infinity (or NaN), so{" "}
        <Link href="/docs/dax/divide">DIVIDE()</Link> and{" "}
        <Link href="/docs/dax/iferror">IFERROR()</Link> were rewritten
        (IFERROR&apos;s live example now shows all three cases). Also fixed:
        CALCULATE never returns a table (
        <Link href="/docs/dax/calculatetable">CALCULATETABLE</Link>), DAX text
        comparison is case-insensitive (
        <Link href="/docs/dax/trim-upper-lower">TRIM, UPPER &amp; LOWER</Link>),{" "}
        <Link href="/docs/dax/related">RELATED</Link> follows a chain of
        relationships, and smaller fixes to FILTER, IF, BLANK vs 0,
        CALENDARAUTO, COUNTROWS, SUMX, VALUES, KEEPFILTERS, and performance.
      </>,
      <>
        Accuracy review of the core docs, part 1 (15 pages). Corrected{" "}
        <Link href="/docs/power-bi-service/security">Row-Level Security</Link>{" "}
        (readers in no role see no data, not all of it; how a mapping
        table&apos;s filter actually reaches the model),{" "}
        <Link href="/docs/power-bi-service/workspaces">Workspaces</Link>{" "}
        (paginated reports work on Pro),{" "}
        <Link href="/docs/modeling/storage-modes">storage modes</Link> (the 1 GB
        and 1-million-row limits), and smaller fixes to CALCULATE, filter
        context, row context, relationships, and time intelligence. Sixteen core
        pages also got real titles and descriptions in place of a placeholder.
      </>,
      <>
        Accuracy review of every blog post from August to October. Rewrote five
        whose diagnosis was wrong:{" "}
        <Link href="/blog/formula-firewall-privacy-level-error">
          Formula.Firewall
        </Link>{" "}
        (the &quot;references other queries&quot; version is about query
        structure, not privacy levels),{" "}
        <Link href="/blog/web-contents-literal-string-parameter-error">
          Web.Contents with a dynamic URL
        </Link>
        ,{" "}
        <Link href="/blog/cannot-convert-null-to-type-table-error">
          null to type Table
        </Link>
        ,{" "}
        <Link href="/blog/calculate-true-false-expression-error">
          CALCULATE in a True/False expression
        </Link>
        , and{" "}
        <Link href="/blog/direct-active-relationship-ambiguity-error">
          direct active relationship
        </Link>
        . Corrected sections in eleven more, including single value for column,
        duplicate values (case and Table.Buffer), not enough memory, and the
        keyboard shortcuts sheet.
      </>,
      <>
        Rewrote{" "}
        <Link href="/blog/key-didnt-match-any-rows-error">
          The Key Didn&apos;t Match Any Rows in the Table
        </Link>
        . It&apos;s a Power Query navigation error (a renamed sheet, a moved
        SharePoint file, a changed schema), not a LOOKUPVALUE one as the earlier
        version said. The genuine LOOKUPVALUE advice moved to a new{" "}
        <Link href="/docs/dax/lookupvalue#when-it-returns-blank-unexpectedly">
          when it returns blank
        </Link>{" "}
        section.
      </>,
      <>
        <Link href="/blog/fix-circular-dependency-dax">
          How to Fix a Circular Dependency Error
        </Link>{" "}
        now covers the two causes people hit most: two calculated columns that
        both use CALCULATE, and a calculated table built with VALUES that&apos;s
        related back to its source.
      </>,
    ],
  },
  {
    date: "2026-11-19",
    entries: [
      <>
        New blog post:{" "}
        <Link href="/blog/totals-dont-add-up">
          Power BI Totals Don&apos;t Add Up
        </Link>
        , on why the total row re-evaluates the measure instead of adding the
        rows, the two usual causes, when a different total is actually right,
        and the SUMX fix. Also new on the homepage: a block for DAX practice and
        the PL-300 guide.
      </>,
      <>
        The <Link href="/dax-practice">DAX practice exercises</Link> grow from
        13 to 30, with a new Iterators &amp; ranking group (context transition,
        RANKX, MAXX over month names) and more filter context, time
        intelligence, and fix-the-bug questions.
      </>,
      <>
        New docs page:{" "}
        <Link href="/docs/ai-power-bi/copilot">Copilot in Power BI</Link>,
        covering what it needs (a paid capacity, not just a Pro license), the
        narrative visual, summarizing a semantic model, and preparing a model
        for it. With it, the <Link href="/pl-300">PL-300 study guide</Link> now
        covers every skill in the exam outline.
      </>,
      <>
        Two new docs pages:{" "}
        <Link href="/docs/dax/quick-measures">Quick Measures</Link>, and{" "}
        <Link href="/docs/power-bi-service/report-delivery">
          Paginated Reports, Export &amp; Page Refresh
        </Link>{" "}
        (when a paginated report is the right tool, export settings and row
        limits, and automatic page refresh for DirectQuery).
      </>,
    ],
  },
  {
    date: "2026-11-17",
    entries: [
      <>
        New docs page:{" "}
        <Link href="/docs/visuals/finding-patterns">Finding Patterns</Link>.
        Explain the increase, groups and bins, automatic clusters, forecasts and
        anomalies, Key Influencers, and the Decomposition Tree, with what each
        needs and where it doesn&apos;t work.
      </>,
      <>
        New docs page:{" "}
        <Link href="/docs/power-bi-service/sharing-and-permissions">
          Sharing, Permissions &amp; Endorsement
        </Link>
        . Sharing an item, Read, Build, Reshare, and Write on semantic models
        (and why Build isn&apos;t a security boundary), promoted and certified
        content, and sensitivity labels.
      </>,
    ],
  },
  {
    date: "2026-11-16",
    entries: [
      <>
        The <Link href="/tools/dax-syntax-checker">DAX Syntax Checker</Link> now
        formats DAX too: long calls split one argument per line, VAR and RETURN
        on their own lines, comments kept. It runs in the browser, and it
        refuses to change anything except spacing and capitals.
      </>,
    ],
  },
  {
    date: "2026-11-15",
    entries: [
      <>
        New docs page:{" "}
        <Link href="/docs/visuals/report-layout">Report Layout</Link>, covering
        page settings, layering and grouping in the Selection pane, mobile
        layout, and accessibility (alt text, tab order, and color).
      </>,
      <>
        New docs page:{" "}
        <Link href="/docs/power-query/reference-vs-duplicate">
          Reference vs. Duplicate Queries
        </Link>
        , with the staging-query pattern for building facts and dimensions from
        one source, why references don&apos;t make refresh run once, and what
        Enable load and Include in report refresh do.
      </>,
      <>
        New docs page:{" "}
        <Link href="/docs/dax/visual-calculations">Visual Calculations</Link>.
        RUNNINGSUM, MOVINGAVERAGE, PREVIOUS, and COLLAPSEALL worked through on
        one example, the Axis and Reset parameters, and when a measure is still
        the better choice.
      </>,
      <>
        Two more docs pages:{" "}
        <Link href="/docs/visuals/drillthrough">Drillthrough</Link> (Keep all
        filters, buttons, cross-report, and why the option goes missing) and{" "}
        <Link href="/docs/visuals/tooltips">Report Page Tooltips</Link> (setup,
        filtering, and why a tooltip shows totals).
      </>,
      <>
        Two new docs pages from the PL-300 gaps:{" "}
        <Link href="/docs/dax-patterns/semi-additive">
          Semi-Additive Measures
        </Link>{" "}
        (closing, opening, and average balances, including snapshots that skip
        days) and{" "}
        <Link href="/docs/modeling/calculation-groups">Calculation Groups</Link>{" "}
        (one PY, YoY, and YTD for every measure, format strings, and the traps).
      </>,
      <>
        New: the <Link href="/pl-300">PL-300 study guide</Link>. Every skill in
        Microsoft&apos;s current exam outline mapped to the page that teaches
        it, and sixteen scenario practice questions, four per skill area.
      </>,
      <>
        New: <Link href="/dax-practice">DAX practice exercises</Link>. Thirteen
        questions on one small model, from DISTINCTCOUNT to KEEPFILTERS, time
        intelligence, and real bugs to fix, each answer explained and linked to
        the page that covers it. Also in the More menu.
      </>,
      <>
        New blog post:{" "}
        <Link href="/blog/sort-by-column-more-than-one-value-error">
          Power BI Sort by Column Error: There Can&apos;t Be More Than One Value
        </Link>
        , covering sort keys that include the year, repeating week labels,
        duplicate names, and a DAX query that finds the offending rows.
      </>,
      <>
        New blog post:{" "}
        <Link href="/blog/scheduled-refresh-turned-off">
          Why Power BI Turned Off Your Scheduled Refresh
        </Link>
        , on schedules disabled after four failures or paused for inactivity,
        how to tell which from the refresh history, and how to keep refresh
        running.
      </>,
      <>
        Three new Power Query error posts:{" "}
        <Link href="/blog/cannot-apply-operator-text-number-error">
          We Cannot Apply Operator &amp; to Types Text and Number
        </Link>
        ,{" "}
        <Link href="/blog/cannot-convert-list-to-text-error">
          We Cannot Convert a Value of Type List to Type Text
        </Link>
        , and{" "}
        <Link href="/blog/invalid-cell-value-na-error">
          DataFormat.Error: Invalid Cell Value &apos;#N/A&apos;
        </Link>
        , the type errors almost everyone meets in their first week of Power
        Query.
      </>,
      <>
        New blog post:{" "}
        <Link href="/blog/dynamic-data-source-refresh-error">
          This Dataset Includes a Dynamic Data Source and Won&apos;t Be
          Refreshed
        </Link>
        , on why the Service can&apos;t refresh a source whose address comes
        from data, and the fix for URLs, API paging, server names from a table,
        per-row file paths, and custom functions.
      </>,
    ],
  },
  {
    date: "2026-11-13",
    entries: [
      <>
        New blog post:{" "}
        <Link href="/blog/gateway-offline-refresh-error">
          The Gateway Is Either Offline or Could Not Be Reached
        </Link>
        , covering sleeping gateway machines, a stopped gateway service, blocked
        ports, out-of-date gateways, and why a second cluster member is the real
        fix.
      </>,
      <>
        Launched <Link href="/tools/weibull-analysis">Weibull Analysis</Link>:
        paste failure and running-unit hours for the shape β, scale η, B10 life,
        reliability at a replacement interval, a Weibull probability plot, and
        the DAX. The new tutorial{" "}
        <Link href="/tutorials/build-a-weibull-reliability-dashboard">
          Build a Weibull Reliability Dashboard in Power BI
        </Link>{" "}
        fits the same Weibull with LINESTX and shows why a replacement interval
        set from MTBF let three pumps in four fail first.
      </>,
      <>
        New blog post:{" "}
        <Link href="/blog/refresh-credentials-invalid-error">
          The Credentials Provided for the Data Source Are Invalid
        </Link>
        , on why scheduled refresh fails in the Service when Desktop works:
        expired OAuth tokens, another owner&apos;s credentials, the wrong
        authentication method, gateway connections, and &ldquo;Skip test
        connection&rdquo;.
      </>,
      <>
        New blog post:{" "}
        <Link href="/blog/variant-data-type-calculated-column-error">
          Expressions That Yield Variant Data-Type Cannot Be Used to Define
          Calculated Columns
        </Link>
        , covering the five ways a calculated column ends up returning two data
        types, from an &ldquo;N/A&rdquo; fallback to a LOOKUPVALUE default, and
        why the same formula works as a measure.
      </>,
    ],
  },
  {
    date: "2026-11-12",
    entries: [
      <>
        Launched the{" "}
        <Link href="/tools/pareto-chart-builder">Pareto Chart Builder</Link>:
        paste defect causes with counts and costs to get a Pareto chart, the
        vital few that reach 80%, and the DAX for a line and clustered column
        chart, with ties and &ldquo;Other&rdquo; ranked the way they should be.
        The new tutorial{" "}
        <Link href="/tutorials/build-a-pareto-chart-dashboard">
          Build a Pareto Chart Dashboard in Power BI
        </Link>{" "}
        shows how ranking by cost instead of count changes which problem gets
        fixed first.
      </>,
      <>
        Added the tutorial{" "}
        <Link href="/tutorials/build-an-spc-control-chart-dashboard">
          Build an SPC Control Chart Dashboard in Power BI
        </Link>
        : an individuals and moving range chart in DAX with limits from a
        baseline, the four Western Electric rules flagged point by point, and
        Cp/Cpk, including why limits from all the data hide the very shift the
        chart should catch.
      </>,
      <>
        Launched the{" "}
        <Link href="/tools/dax-syntax-checker">DAX Syntax Checker</Link>: paste
        a formula that fails with &ldquo;The syntax for &lsquo;...&rsquo; is
        incorrect&rdquo; to see the real mistake marked in place, from trailing
        commas and unbalanced parentheses to curly quotes, semicolon separators,
        and unquoted table names, with one-click fixes. Each cause is explained
        in{" "}
        <Link href="/blog/dax-syntax-is-incorrect-error">
          the new blog post
        </Link>
        .
      </>,
    ],
  },
  {
    date: "2026-11-11",
    entries: [
      <>
        Launched the{" "}
        <Link href="/tools/control-chart-builder">Control Chart Builder</Link>:
        paste measurements or defect counts to get an I-MR, X̄-R, or p control
        chart with limits set from a baseline, the four Western Electric rules
        flagged point by point, and Cp/Cpk against spec limits, plus the DAX to
        build the same chart in Power BI.
      </>,
    ],
  },
  {
    date: "2026-11-08",
    entries: [
      <>
        Added a{" "}
        <Link href="/tutorials/build-a-schedule-risk-monte-carlo-dashboard">
          Monte Carlo schedule risk dashboard tutorial
        </Link>
        : 10,000 simulated schedules built in DAX from three-point estimates,
        with an S-curve, P50/P80/P90 finish dates, the real odds of hitting the
        plan, and which tasks drive the finish.
      </>,
    ],
  },
  {
    date: "2026-11-07",
    entries: [
      <>
        Launched the{" "}
        <Link href="/tools/schedule-risk-simulator">
          Schedule Risk Simulator
        </Link>
        : paste tasks with three-point duration estimates and predecessors to
        run a Monte Carlo simulation of the finish date, with an S-curve,
        P50/P80/P90 dates, the chance of hitting a target, and how often each
        task is critical, plus a CSV of the runs and the DAX to chart them in
        Power BI.
      </>,
    ],
  },
  {
    date: "2026-11-06",
    entries: [
      <>
        Launched the{" "}
        <Link href="/tools/traceability-matrix-builder">
          Traceability Matrix Builder
        </Link>
        : paste requirements, requirement-to-test links, and test results to get
        a traceability matrix, coverage %, verified %, pass rate, and the
        requirements with no test mapped, plus the matching DAX.
      </>,
    ],
  },
  {
    date: "2026-11-05",
    entries: [
      <>
        Launched the <Link href="/tools/fmea-calculator">FMEA Calculator</Link>:
        paste failure modes to get RPNs and High/Medium/Low action priority,
        with a severity override that flags rare but serious failure modes RPN
        alone would rank low, plus the matching DAX.
      </>,
      <>
        Every tool page now has its own preview image when shared, and the Tools
        and More menus in the header were rebuilt.
      </>,
    ],
  },
  {
    date: "2026-11-04",
    entries: [
      <>
        Launched the{" "}
        <Link href="/tools/field-parameter-generator">
          Field Parameter Generator
        </Link>
        : list measures or columns with display names, sort order, and optional
        groups to get the field parameter DAX, a slicer preview, and a dynamic
        title measure.
      </>,
      <>
        Launched the{" "}
        <Link href="/tools/risk-matrix-builder">Risk Matrix Builder</Link>:
        paste a risk register to get a 5×5 heat map, scores, adjustable
        Critical/High/Medium bands, and a ranked list, plus the DAX for Risk
        Score, Risk Level, and the matrix visual&apos;s cell colors.
      </>,
    ],
  },
  {
    date: "2026-11-03",
    entries: [
      <>
        Launched the{" "}
        <Link href="/tools/reliability-calculator">Reliability Calculator</Link>
        : paste a failure log or enter totals to get MTBF, MTTR, availability,
        failure rate, and mission reliability, with a per-asset breakdown that
        flags single-failure assets and the matching DAX measures.
      </>,
      <>
        Linked the free tools from the docs pages, tutorials, and cheat sheets
        that cover what each one generates.
      </>,
    ],
  },
  {
    date: "2026-11-02",
    entries: [
      <>
        Launched the <Link href="/tools/evm-calculator">EVM Calculator</Link>:
        enter BAC, PV, EV, and AC to get CPI, SPI, variances, EAC, ETC, VAC, and
        TCPI, with a plain-English status, a cost-vs-schedule chart, three EAC
        methods side by side, and the matching DAX measures. Also added a free
        tools section to the homepage.
      </>,
    ],
  },
  {
    date: "2026-11-01",
    entries: [
      <>
        Added a <Link href="/tools">Tools</Link> page that collects every
        generator in one place, and launched the{" "}
        <Link href="/tools/format-string-builder">Format String Builder</Link>:
        custom format strings for K, M, and B, currency, percentages, and
        negatives in parentheses, with a live preview and a dynamic format
        string for automatic K/M/B.
      </>,
      <>
        Launched the{" "}
        <Link href="/tools/time-intelligence-generator">
          Time Intelligence Generator
        </Link>
        : pick a base measure and get YTD, prior year, YoY %, rolling 12 month,
        and running total measures, either as separate measures (or one DAX
        query view script) or as a calculation group, with fiscal year support
        and a month-by-month preview.
      </>,
      <>
        Launched the{" "}
        <Link href="/tools/date-table-generator">Date Table Generator</Link>:
        pick a range, fiscal year start, week start, and columns, and get a date
        table to paste into Power BI as DAX or Power Query M, with a row preview
        and the sort-by-column settings it needs. Free, with no request limit.
      </>,
    ],
  },
  {
    date: "2026-10-29",
    entries: [
      <>
        Diagram 26:{" "}
        <Link href="/docs/dax-patterns/running-total">Running Total</Link>. A
        staircase grid shows which dates FILTER(ALL(...)) keeps for every row of
        the visual, why MAX() still returns the current row&apos;s date, and how
        adding a Year condition makes the total restart each January.
      </>,
      <>
        Diagram 27:{" "}
        <Link href="/docs/dax-patterns/percent-of-total">Percent of Total</Link>
        . One numerator against three denominators (ALL, ALLEXCEPT, and none at
        all), with the matrix visual each one produces, so the
        every-row-shows-100% mistake is visible at a glance.
      </>,
      <>
        Diagram 28:{" "}
        <Link href="/docs/governance/rls-matrix">RLS Role Matrix</Link>. Four
        roles against one model, showing which tables each role&apos;s filter
        reaches, which it can&apos;t (filters don&apos;t flow back up a
        relationship), and why a documented full-access role and a forgotten one
        look identical in Power BI.
      </>,
      <>
        Diagram 29: <Link href="/docs/dax/variables">Variables</Link>. A
        variable is computed once, where it&apos;s declared, and stored as a
        value, so wrapping it in CALCULATE() later quietly changes nothing.
        Added that mistake to the page too.
      </>,
      <>
        Diagram 30: <Link href="/docs/modeling/date-tables">Date Tables</Link>.
        Each column&apos;s job on real rows across a July fiscal year boundary,
        why a date table built from sales dates has gaps, and how one order
        lands in a different fiscal year depending on which date relationship is
        active.
      </>,
      <>
        Diagram 31:{" "}
        <Link href="/docs/visuals/field-parameters">Field Parameters</Link>. The
        real three-column table Desktop generates (display name, hidden NAMEOF()
        reference, order), and one chart switching from Revenue by Category to
        Profit by Region. Also corrected how slicer labels are renamed: edit the
        display-name string, no calculated column needed.
      </>,
    ],
  },
  {
    date: "2026-10-26 – 2026-10-28",
    entries: [
      <>
        Eleven more anatomy diagrams, bringing the total to 22, focused on how
        DAX evaluates filters and iterations:{" "}
        <Link href="/docs/dax/calculate">CALCULATE()</Link> (filter context
        before and after, plus a second diagram for context transition),{" "}
        <Link href="/docs/dax/sumx">SUMX()</Link>,{" "}
        <Link href="/docs/dax/filter">FILTER()</Link>,{" "}
        <Link href="/docs/dax/filter-functions">
          ALL(), ALLEXCEPT() &amp; REMOVEFILTERS()
        </Link>
        , <Link href="/docs/dax/rankx">RANKX()</Link>, and one for every
        systems-engineering pattern:{" "}
        <Link href="/docs/dax-patterns/evm-metrics">EVM Metrics</Link>, a{" "}
        <Link href="/docs/dax-patterns/risk-score-heat-map">
          Risk Score &amp; Heat Map
        </Link>{" "}
        5×5 matrix,{" "}
        <Link href="/docs/dax-patterns/fmea-rpn-scoring">
          FMEA &amp; RPN Scoring
        </Link>{" "}
        (the severity override that catches a dangerous failure mode with the
        lowest RPN on the register), a failure timeline for{" "}
        <Link href="/docs/dax-patterns/reliability-mtbf-mttr">
          MTBF, MTTR &amp; Availability
        </Link>
        , and a requirements-to-tests matrix for{" "}
        <Link href="/docs/dax-patterns/coverage-verification">
          Coverage &amp; Verification
        </Link>
        . All five use the same datasets as their tutorials (
        <Link href="/tutorials/build-an-evm-dashboard">EVM dashboard</Link>,{" "}
        <Link href="/tutorials/build-a-risk-register-dashboard">
          risk register
        </Link>
        , <Link href="/tutorials/build-an-fmea-dashboard">FMEA dashboard</Link>,{" "}
        <Link href="/tutorials/build-a-reliability-mtbf-mttr-dashboard">
          reliability dashboard
        </Link>
        ,{" "}
        <Link href="/tutorials/build-a-requirements-traceability-matrix">
          traceability matrix
        </Link>
        ) so every number matches.
      </>,
      <>
        Three more, bringing the total to 25:{" "}
        <Link href="/docs/power-query/merge-queries">Merge Queries</Link> (the
        nested table column, and how a duplicate key silently inflates a total
        on expand),{" "}
        <Link href="/docs/power-query/table-pivot-unpivot">Unpivot</Link>{" "}
        (headers becoming values, and nulls dropping out), and{" "}
        <Link href="/docs/dax/time-intelligence">Time Intelligence</Link> (the
        exact months DATESYTD, SAMEPERIODLASTYEAR, DATEADD, and DATESINPERIOD
        each hand to CALCULATE).
      </>,
      <>
        Fixed a misleading example on{" "}
        <Link href="/docs/dax/row-context">Row Context</Link>: a fact-table
        calculated column dividing by <code>[Total Sales]</code> was presented
        as context transition working correctly, when it actually returns about
        100% on every row. The section now explains why, and shows the correct
        form.
      </>,
    ],
  },
  {
    date: "2026-10-24 – 2026-10-25",
    entries: [
      <>
        Took anatomy diagrams beyond single functions into data modeling, with
        six more: <Link href="/docs/modeling/relationships">Relationships</Link>
        , <Link href="/docs/modeling/bridge-tables">Bridge Tables</Link>,{" "}
        <Link href="/docs/modeling/many-to-many">Many-to-Many</Link>,{" "}
        <Link href="/docs/modeling/slowly-changing-dimensions">
          Slowly Changing Dimensions
        </Link>
        , <Link href="/docs/modeling/storage-modes">Composite Models</Link>, and{" "}
        <Link href="/docs/modeling/aggregations">Aggregations</Link>.
      </>,
      <>
        Redesigned the homepage to embed a working DIVIDE() playground, with
        one-click presets, and the full LOOKUPVALUE() anatomy diagram directly,
        instead of only linking to them.
      </>,
      <>
        Added a{" "}
        <Link href="/blog/power-bi-desktop-keyboard-shortcuts-cheat-sheet">
          Power BI Desktop Keyboard Shortcuts Cheat Sheet
        </Link>{" "}
        — DAX formula bar editing, report canvas, and table/matrix navigation
        shortcuts, verified against Microsoft&apos;s own documentation.
      </>,
    ],
  },
  {
    date: "2026-10-21 – 2026-10-23",
    entries: [
      <>
        Introduced a new visual format: &quot;function anatomy&quot; diagrams
        that break a function down into numbered, color-coded pieces tied to a
        worked example. Replaced the old ASCII{" "}
        <Link href="/docs/modeling/star-schema">Star Schema</Link> diagram with
        a real SVG version, then shipped four more, each using a shape matched
        to how that function actually evaluates:{" "}
        <Link href="/docs/dax/lookupvalue">LOOKUPVALUE()</Link>,{" "}
        <Link href="/docs/dax/switch">SWITCH()</Link>,{" "}
        <Link href="/docs/dax/related">RELATED()</Link>, and{" "}
        <Link href="/docs/power-query/table-selectrows">
          Table.SelectRows()
        </Link>
        . Surfaced on the homepage as a second way to learn, alongside the live
        playgrounds.
      </>,
      <>
        Added an{" "}
        <Link href="/docs/power-query/m-language">M Case Sensitivity</Link>{" "}
        playground — bringing the live playground count to 75 — and fixed a real
        bug along the way: two existing playgrounds had been miscategorized
        since they were added, so the playground browser&apos;s DAX / Power
        Query M filter was showing and hiding them incorrectly.
      </>,
    ],
  },
  {
    date: "2026-10-17 – 2026-10-20",
    entries: [
      <>
        Added a dedicated{" "}
        <Link href="/docs/dax/calculatetable">CALCULATETABLE()</Link> page and
        nine more playgrounds, several of which caught real bugs while being
        built: <Link href="/docs/dax/time-intelligence">Running Totals</Link>,{" "}
        <Link href="/docs/power-query/table-transformcolumntypes">
          Table.TransformColumnTypes() vs. Table.TransformColumns()
        </Link>
        ,{" "}
        <Link href="/docs/power-query/custom-functions">
          Recursive Functions (Factorial)
        </Link>
        , <Link href="/docs/power-query/merge-vs-append">Merge vs. Append</Link>{" "}
        (fixed a silent column-name collision bug),{" "}
        <Link href="/docs/dax/measures">Measure Dependencies</Link>,{" "}
        <Link href="/docs/dax/user-defined-functions">
          UDF val vs. expr parameters
        </Link>
        ,{" "}
        <Link href="/docs/power-query/query-folding">Query Folding order</Link>,
        and <Link href="/docs/power-query/table-buffer">Table.Buffer()</Link>.
      </>,
    ],
  },
  {
    date: "2026-10-03 – 2026-10-08",
    entries: [
      <>
        Added real, downloadable <code>.csv</code> sample data for all 6
        tutorials, verified byte-for-byte against each tutorial&apos;s own
        source data.
      </>,
      <>
        Added three blog posts:{" "}
        <Link href="/blog/direct-active-relationship-ambiguity-error">
          Direct/Active Relationship Ambiguity Error
        </Link>
        ,{" "}
        <Link href="/blog/systems-engineering-dax-patterns-cheat-sheet">
          Systems Engineering DAX Patterns Cheat Sheet
        </Link>
        , and{" "}
        <Link href="/blog/visual-has-exceeded-available-resources-error">
          &quot;Visual Has Exceeded the Available Resources&quot;
        </Link>
        .
      </>,
      <>
        Added{" "}
        <Link href="/docs/power-query/list-accumulate">
          List.Transform() vs. Table.AddColumn()
        </Link>
        , <Link href="/docs/dax/calculated-tables">Calculated Tables</Link>{" "}
        (refresh-time vs. live-measure behavior), and{" "}
        <Link href="/docs/dax/filter-context">Filter Context</Link>{" "}
        (cross-filtering between visuals) playgrounds.
      </>,
    ],
  },
  {
    date: "2026-09-26 – 2026-09-29",
    entries: [
      <>
        Added a{" "}
        <Link href="/tutorials/build-an-fmea-dashboard">
          Build an FMEA Dashboard
        </Link>{" "}
        tutorial with its matching{" "}
        <Link href="/docs/dax-patterns/fmea-rpn-scoring">
          FMEA / RPN Scoring
        </Link>{" "}
        pattern reference, all RPN math verified independently before shipping.
      </>,
      <>
        Added{" "}
        <Link href="/docs/power-query/list-accumulate">List.Accumulate()</Link>,{" "}
        <Link href="/docs/power-query/list-generate">List.Generate()</Link> (an
        off-by-one boundary condition), and two DAX playgrounds for{" "}
        <Link href="/docs/dax/countrows">COUNTX()</Link> and sorting a column by
        another column.
      </>,
    ],
  },
  {
    date: "2026-09-12 – 2026-09-24",
    entries: [
      <>
        Added a{" "}
        <Link href="/blog/dax-text-functions-cheat-sheet">
          DAX Text Functions Cheat Sheet
        </Link>{" "}
        and two error-message posts:{" "}
        <Link href="/blog/table-of-multiple-values-supplied-error">
          A Table of Multiple Values Was Supplied
        </Link>{" "}
        and{" "}
        <Link href="/blog/calculate-true-false-expression-error">
          CALCULATE Used in a True/False Expression
        </Link>
        .
      </>,
      <>
        Added around 15 more playgrounds across DAX and Power Query, including{" "}
        <Link href="/docs/dax/rankx">RANKX() Skip vs. Dense ranking</Link>,{" "}
        <Link href="/docs/dax/userelationship">USERELATIONSHIP()</Link>,{" "}
        <Link href="/docs/dax/lookupvalue">LOOKUPVALUE()</Link>,{" "}
        <Link href="/docs/dax/related">RELATEDTABLE()</Link>,{" "}
        <Link href="/docs/power-query/table-replacevalue">
          Table.ReplaceValue()
        </Link>
        ,{" "}
        <Link href="/docs/dax/distinctcount">
          DISTINCTCOUNT() vs. DISTINCTCOUNTNOBLANK()
        </Link>
        ,{" "}
        <Link href="/docs/dax/countrows">
          COUNTROWS() vs. COUNT() vs. COUNTA()
        </Link>
        , <Link href="/docs/dax/sumx">SUMX()</Link>,{" "}
        <Link href="/docs/dax/selectedvalue">SELECTEDVALUE()</Link>,{" "}
        <Link href="/docs/power-query/table-selectrows">
          Table.SelectRows()
        </Link>
        ,{" "}
        <Link href="/docs/power-query/table-addcolumn">
          Table.AddColumn() vs. Table.TransformColumns()
        </Link>
        , <Link href="/docs/dax/earlier">EARLIER()</Link>, and{" "}
        <Link href="/docs/dax/calculate">CALCULATE() + ALL() + FILTER()</Link>.
      </>,
    ],
  },
  {
    date: "2026-09-05 – 2026-09-11",
    entries: [
      <>
        Added around 10 more playgrounds, including{" "}
        <Link href="/docs/dax/keepfilters">KEEPFILTERS()</Link>,{" "}
        <Link href="/docs/dax/values-distinct">VALUES() vs. DISTINCT()</Link>,{" "}
        <Link href="/docs/dax/addcolumns-selectcolumns">
          ADDCOLUMNS() vs. SELECTCOLUMNS()
        </Link>
        , <Link href="/docs/dax/crossfilter">CROSSFILTER()</Link>,{" "}
        <Link href="/docs/dax/iferror">IFERROR()</Link>,{" "}
        <Link href="/docs/dax/filter-functions">ALL() vs. ALLSELECTED()</Link>,{" "}
        <Link href="/docs/power-query/merge-vs-append">
          Merge Queries join-kind behavior
        </Link>
        , <Link href="/docs/power-query/table-group">Table.Group()</Link>, and{" "}
        <Link href="/docs/power-query/table-pivot-unpivot">
          Unpivot Columns vs. Unpivot Other Columns
        </Link>
        .
      </>,
      <>
        Added tag filtering to the <Link href="/blog">Blog</Link> and search +
        language filtering to the <Link href="/playground">Playground</Link>{" "}
        index.
      </>,
    ],
  },
  {
    date: "2026-09-04 – 2026-09-05",
    entries: [
      <>
        Added four new <Link href="/docs/dax-patterns">DAX Patterns</Link> pages
        built around real systems and program engineering scenarios, each paired
        with its full tutorial walkthrough:{" "}
        <Link href="/docs/dax-patterns/evm-metrics">
          Earned Value Management (EVM) Metrics
        </Link>
        ,{" "}
        <Link href="/docs/dax-patterns/risk-score-heat-map">
          Risk Score &amp; Heat Map
        </Link>
        ,{" "}
        <Link href="/docs/dax-patterns/coverage-verification">
          Coverage &amp; Verification (Requirements Traceability)
        </Link>
        , and{" "}
        <Link href="/docs/dax-patterns/reliability-mtbf-mttr">
          Reliability Metrics (MTBF, MTTR &amp; Availability)
        </Link>
        .
      </>,
      <>
        Switched the documentation section to a new layout with a tabbed navbar
        (Get Started, DAX, Power Query, Modeling &amp; Visuals, Service &amp;
        Governance) for faster jumping between topics, and made better use of
        the screen on wide monitors.
      </>,
    ],
  },
  {
    date: "2026-09-02 – 2026-09-04",
    entries: [
      <>
        Added 10 more interactive &quot;Try it live&quot; playgrounds to the
        Power Query and DAX references, bringing the total to 32 live examples
        across the site:{" "}
        <Link href="/docs/power-query/datetime-localnow">
          DateTime.LocalNow()
        </Link>
        ,{" "}
        <Link href="/docs/power-query/list-distinct-contains">
          List.Distinct() &amp; List.Contains()
        </Link>
        ,{" "}
        <Link href="/docs/dax/mid-left-right">LEFT(), RIGHT() &amp; MID()</Link>
        , <Link href="/docs/dax/blank-vs-zero">BLANK() vs 0</Link>,{" "}
        <Link href="/docs/dax/trim-upper-lower">
          TRIM(), UPPER() &amp; LOWER()
        </Link>
        , <Link href="/docs/dax/datediff">DATEDIFF()</Link>,{" "}
        <Link href="/docs/dax/calendar-calendarauto">
          CALENDAR() vs CALENDARAUTO()
        </Link>
        ,{" "}
        <Link href="/docs/dax/dateadd-parallelperiod">
          DATEADD() vs PARALLELPERIOD()
        </Link>
        ,{" "}
        <Link href="/docs/dax/union">UNION(), EXCEPT() &amp; INTERSECT()</Link>,
        and{" "}
        <Link href="/docs/dax/today-now">
          TODAY() &amp; NOW(): Calculated Column vs Measure Timing
        </Link>
        .
      </>,
    ],
  },
  {
    date: "2026-08-29",
    entries: [
      <>
        Closed a major documentation gap between DAX and Power Query: added 19
        full Power Query M pages covering table, list, text, and custom
        functions, error handling, date/duration functions, and source
        connectors — including{" "}
        <Link href="/docs/power-query/custom-functions">Custom Functions</Link>,{" "}
        <Link href="/docs/power-query/table-transformcolumntypes">
          Table.TransformColumnTypes()
        </Link>
        ,{" "}
        <Link href="/docs/power-query/list-accumulate">List.Accumulate()</Link>,{" "}
        <Link href="/docs/power-query/error-handling">
          Error Handling (try...otherwise)
        </Link>
        , and <Link href="/docs/power-query/sql-database">Sql.Database()</Link>.
        Each linked from the{" "}
        <Link href="/docs/power-query/functions">M Function Reference</Link>.
      </>,
      <>
        Added two more error-message posts:{" "}
        <Link href="/blog/too-many-elements-in-enumeration-pivot-error">
          There Were Too Many Elements in the Enumeration
        </Link>{" "}
        (a Table.Pivot duplicate-key error) and{" "}
        <Link href="/blog/cannot-convert-null-to-type-table-error">
          We Cannot Convert the Value Null to Type Table
        </Link>
        .
      </>,
      <>
        Added a dedicated <Link href="/pricing">Pricing</Link> page for the DAX
        Formula Builder and Ask AI Pro tier, linked from the main navigation.
      </>,
    ],
  },
  {
    date: "2026-08-27 – 2026-08-28",
    entries: [
      <>
        Added four more Power Query pages closing the biggest remaining gaps:{" "}
        <Link href="/docs/power-query/table-selectrows">
          Table.SelectRows()
        </Link>
        ,{" "}
        <Link href="/docs/power-query/table-addcolumn">Table.AddColumn()</Link>,{" "}
        <Link href="/docs/power-query/table-pivot-unpivot">
          Table.Pivot() &amp; Table.Unpivot()
        </Link>
        , and{" "}
        <Link href="/docs/power-query/merge-vs-append">Merge vs. Append</Link>.
      </>,
      <>
        Added six more error-message blog posts, continuing the pattern of
        titling posts after the literal error text:{" "}
        <Link href="/blog/web-contents-literal-string-parameter-error">
          Web.Contents Can Only Accept a Literal String
        </Link>
        ,{" "}
        <Link href="/blog/not-enough-memory-power-bi-desktop">
          There Isn&apos;t Enough Memory to Complete This Operation
        </Link>
        ,{" "}
        <Link href="/blog/ole-db-odbc-connection-error">
          OLE DB or ODBC Error
        </Link>
        , and{" "}
        <Link href="/blog/dax-comparison-operations-do-not-support-error">
          DAX Comparison Operations Do Not Support...
        </Link>
        .
      </>,
    ],
  },
  {
    date: "2026-08-26",
    entries: [
      <>
        Launched <strong>Ask AI</strong> — a page-scoped AI chat panel on every
        documentation page, free up to 5 questions a day.
      </>,
    ],
  },
  {
    date: "2026-08-24 – 2026-08-25",
    entries: [
      <>
        Launched the{" "}
        <Link href="/tools/dax-formula-builder">DAX Formula Builder</Link> —
        describe a calculation or transformation in plain English and get back a
        real DAX measure or Power Query M step, free up to 5 requests a day.
      </>,
      <>
        Added{" "}
        <Link href="/docs/dax/user-defined-functions">
          DAX User-Defined Functions (UDFs)
        </Link>
        , <Link href="/docs/dax/divide">DIVIDE</Link>,{" "}
        <Link href="/docs/dax/if">IF</Link>,{" "}
        <Link href="/docs/dax/sumx">SUMX</Link>,{" "}
        <Link href="/docs/dax/countrows">COUNTROWS</Link>,{" "}
        <Link href="/docs/dax/distinctcount">DISTINCTCOUNT</Link>, and{" "}
        <Link href="/docs/dax/earlier">EARLIER</Link>.
      </>,
      <>
        Added two new tutorials:{" "}
        <Link href="/tutorials/build-a-risk-register-dashboard">
          Build a Risk Register Dashboard
        </Link>{" "}
        and{" "}
        <Link href="/tutorials/build-a-reliability-mtbf-mttr-dashboard">
          Build a Reliability (MTBF/MTTR) Dashboard
        </Link>
        .
      </>,
    ],
  },
  {
    date: "2026-08-11",
    entries: [
      <>
        Added a <Link href="/docs/dax/functions">DAX Function Reference</Link> —
        a categorized index of common DAX functions, linking to the full
        explanations where available.
      </>,
      <>
        Launched the <Link href="/blog">Blog</Link> — practical fixes and cheat
        sheets, starting with{" "}
        <Link href="/blog/fix-circular-dependency-dax">
          Fix a Circular Dependency in DAX
        </Link>
        ,{" "}
        <Link href="/blog/power-query-expression-error-field-not-found">
          Power Query&apos;s &quot;field wasn&apos;t found&quot; error
        </Link>
        , and a{" "}
        <Link href="/blog/dax-time-intelligence-cheat-sheet">
          DAX Time Intelligence Cheat Sheet
        </Link>
        .
      </>,
    ],
  },
  {
    date: "2026-08-10",
    entries: [
      <>
        Built out the{" "}
        <Link href="/docs/fabric/introduction">Microsoft Fabric</Link> section:{" "}
        <Link href="/docs/fabric/onelake">OneLake</Link>,{" "}
        <Link href="/docs/fabric/lakehouse">Lakehouse</Link>,{" "}
        <Link href="/docs/fabric/data-warehouse">Data Warehouse</Link>,{" "}
        <Link href="/docs/fabric/data-factory">Data Factory</Link>,{" "}
        <Link href="/docs/fabric/direct-lake">Direct Lake Mode</Link>, and{" "}
        <Link href="/docs/fabric/capacity">
          Fabric Capacity &amp; Cost Management
        </Link>
        .
      </>,
      <>
        Added <Link href="/docs/dax/related">RELATED &amp; RELATEDTABLE</Link>,{" "}
        <Link href="/docs/dax/lookupvalue">LOOKUPVALUE</Link>,{" "}
        <Link href="/docs/dax/selectedvalue">SELECTEDVALUE</Link>,{" "}
        <Link href="/docs/dax/switch">SWITCH</Link>,{" "}
        <Link href="/docs/dax/rankx">RANKX</Link>,{" "}
        <Link href="/docs/dax/topn">TOPN</Link>,{" "}
        <Link href="/docs/dax/summarize">SUMMARIZE</Link>,{" "}
        <Link href="/docs/dax/userelationship">USERELATIONSHIP</Link>, and{" "}
        <Link href="/docs/dax/performance">Performance Optimization</Link>.
      </>,
      <>
        Filled in several placeholder pages that had little or no real content,
        across <Link href="/docs/modeling/bridge-tables">Modeling</Link>,{" "}
        <Link href="/docs/power-query/editor">Power Query</Link>, and{" "}
        <Link href="/docs/ai-power-bi/dax-with-ai">AI-Assisted Power BI</Link>.
      </>,
      <>
        Added worked{" "}
        <Link href="/docs/power-query/editor">Advanced Editor</Link> examples:
        error handling with <code>try...otherwise</code>, and what a UI-built
        merge actually generates.
      </>,
      <>
        Fixed 11 broken internal links and wired two pages that existed but
        weren&apos;t reachable from navigation back into the site.
      </>,
    ],
  },
  {
    date: "2026-08-06",
    entries: [
      <>
        Added <Link href="/docs/fabric/introduction">Microsoft Fabric</Link> —
        OneLake, core workloads (Lakehouse, Warehouse, Data Factory, Real-Time
        Intelligence), and how Direct Lake connects Power BI to Fabric data.
      </>,
      <>
        Added a <Link href="/docs">documentation landing page</Link> at{" "}
        <code>/docs</code>, which previously had no page of its own.
      </>,
      <>
        Added a <Link href="/docs/governance/rls-matrix">Governance</Link>{" "}
        section —{" "}
        <Link href="/docs/governance/rls-matrix">RLS Role Matrix</Link>,{" "}
        <Link href="/docs/governance/gateway-refresh">
          Gateway &amp; Refresh Architecture
        </Link>
        , and{" "}
        <Link href="/docs/governance/report-themes">
          Report Theme JSON Files
        </Link>
        .
      </>,
    ],
  },
  {
    date: "2026-08-05",
    entries: [
      <>
        Added <Link href="/docs/power-bi-service/dataflows">Dataflows</Link>,{" "}
        <Link href="/docs/power-bi-service/deployment-pipelines">
          Deployment Pipelines
        </Link>
        , <Link href="/docs/visuals/field-parameters">Field Parameters</Link>,
        and <Link href="/docs/modeling/aggregations">Aggregations</Link>.
      </>,
      <>
        Added{" "}
        <Link href="/docs/modeling/composite-models">Composite Models</Link> —
        combining multiple data sources in one model, cross-source
        relationships, and query performance.
      </>,
    ],
  },
  {
    date: "2026-08-04",
    entries: [
      <>
        Added{" "}
        <Link href="/docs/power-bi-service/security">Row-Level Security</Link> —
        static vs. dynamic RLS, <code>USERPRINCIPALNAME()</code>-based dynamic
        security, and common mistakes.
      </>,
      <>
        Added{" "}
        <Link href="/docs/modeling/storage-modes">DirectQuery vs. Import</Link>{" "}
        — storage modes, composite models, and when to use each.
      </>,
      <>
        Added{" "}
        <Link href="/docs/visuals/bookmarks">
          Bookmarks &amp; Interactivity
        </Link>{" "}
        — bookmarks, drill-through, and report page tooltips.
      </>,
      <>
        Added the remaining Power BI Service pages:{" "}
        <Link href="/docs/power-bi-service/workspaces">Workspaces</Link>,{" "}
        <Link href="/docs/power-bi-service/dashboards">Dashboards</Link>,{" "}
        <Link href="/docs/power-bi-service/refresh">Refresh</Link>.
      </>,
      <>
        Added the remaining Visuals pages:{" "}
        <Link href="/docs/visuals/charts">Charts</Link>,{" "}
        <Link href="/docs/visuals/tables">Tables</Link>,{" "}
        <Link href="/docs/visuals/slicers">Slicers</Link>,{" "}
        <Link href="/docs/visuals/formatting">Formatting</Link>.
      </>,
      <>
        Added the remaining DAX Patterns pages:{" "}
        <Link href="/docs/dax-patterns/totals">Totals</Link>,{" "}
        <Link href="/docs/dax-patterns/ranking">Ranking</Link>,{" "}
        <Link href="/docs/dax-patterns/percent-of-total">Percent of Total</Link>
        , <Link href="/docs/dax-patterns/running-total">Running Total</Link>.
      </>,
      <>
        Added <Link href="/docs/dax/calculated-tables">Calculated Tables</Link>,
        the remaining Power Query pages (
        <Link href="/docs/power-query/introduction">Introduction</Link>,{" "}
        <Link href="/docs/power-query/transformations">Transformations</Link>,{" "}
        <Link href="/docs/power-query/query-folding">Query Folding</Link>), and
        the remaining Getting Started pages (
        <Link href="/docs/getting-started/installation">Installation</Link>,{" "}
        <Link href="/docs/getting-started/power-bi-overview">
          Power BI Overview
        </Link>
        ).
      </>,
      <>
        Fixed several DAX and Power Query code examples that were mislabeled as
        SQL, which gave them incorrect syntax highlighting.
      </>,
    ],
  },
  {
    date: "2026-08-03",
    entries: [
      <>
        Fixed garbled characters (arrows, em dashes, checkmarks) across 9 pages,
        left behind by a prior encoding issue.
      </>,
      <>
        Fixed stray leftover text and formatting issues in the Power Query
        content.
      </>,
    ],
  },
  {
    date: "2026-07-31 – 2026-08-02",
    entries: [
      <>
        Added{" "}
        <Link href="/docs/dax/iterator">Iterator Functions (X Functions)</Link>{" "}
        and <Link href="/docs/dax/variables">Variables (VAR)</Link>.
      </>,
      <>
        Updated{" "}
        <Link href="/docs/dax/time-intelligence">Time Intelligence</Link>{" "}
        content and fixed frontmatter formatting issues.
      </>,
    ],
  },
  {
    date: "2026-07-30",
    entries: [<>Initial launch of the PBIDocs Power BI documentation site.</>],
  },
];
