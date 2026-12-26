// Power BI interview questions with model answers. Each answer is short enough to say
// out loud; "strong" is what separates a good answer from a memorized one; "learn"
// points to the PBIDocs page that covers it. Keep answers consistent with those pages.

export type Topic = 'Fundamentals' | 'Power Query' | 'Modeling' | 'DAX' | 'Service & security' | 'Scenarios';

export interface InterviewQuestion {
  id: string;
  topic: Topic;
  q: string;
  a: string;
  strong: string;
  learn: { href: string; label: string };
}

export const TOPICS: Topic[] = ['Fundamentals', 'Power Query', 'Modeling', 'DAX', 'Service & security', 'Scenarios'];

export const QUESTIONS: InterviewQuestion[] = [
  // ---- Fundamentals ----
  {
    id: 'desktop-vs-service',
    topic: 'Fundamentals',
    q: 'What is the difference between Power BI Desktop and the Power BI service?',
    a: 'Desktop is the free Windows application where you connect to data, shape it in Power Query, build the model and measures, and design reports. The service is the cloud side: you publish to a workspace, schedule refresh, share reports and apps, and apply security.',
    strong: 'Mention that the model and report are built in Desktop, while refresh, sharing, and row-level security members are managed in the service.',
    learn: { href: '/docs/getting-started/power-bi-overview', label: 'Power BI overview' },
  },
  {
    id: 'report-vs-dashboard',
    topic: 'Fundamentals',
    q: 'What is the difference between a report and a dashboard?',
    a: 'A report can have many pages of interactive visuals, all built on one semantic model. A dashboard is a single page in the service made of tiles pinned from one or more reports, and it can combine several models.',
    strong: 'Point out that dashboards exist only in the service, and that most teams now share reports through apps instead.',
    learn: { href: '/docs/power-bi-service/dashboards', label: 'Dashboards' },
  },
  {
    id: 'licenses',
    topic: 'Fundamentals',
    q: 'Which licenses do people need to share and view reports?',
    a: 'To share content, the creator needs Pro (or Premium Per User). Viewers need Pro too, unless the workspace is on a Premium capacity or a Fabric capacity of F64 or larger, where Free users can view. Content in a PPU workspace needs PPU for everyone who views it.',
    strong: 'Explain why organizations move to capacity: it removes per-viewer licensing for large audiences, while creators still need Pro.',
    learn: { href: '/docs/getting-started/power-bi-overview', label: 'Licensing' },
  },
  {
    id: 'storage-modes',
    topic: 'Fundamentals',
    q: 'Explain Import, DirectQuery, and Direct Lake.',
    a: 'Import copies the data into the model, which is fast to query but only as fresh as the last refresh. DirectQuery leaves the data at the source and sends a query for every visual, so it\'s current but depends on the source\'s speed. Direct Lake, in Fabric, reads Delta tables in OneLake directly into memory without an import refresh.',
    strong: 'Give the trade-off for each, and mention composite models for mixing Import and DirectQuery tables.',
    learn: { href: '/docs/modeling/storage-modes', label: 'Storage modes' },
  },
  {
    id: 'semantic-model',
    topic: 'Fundamentals',
    q: 'What is a semantic model?',
    a: 'It\'s the tables, relationships, measures, and security that reports query. It used to be called a dataset. One semantic model can serve many reports, which keeps everyone on the same definitions.',
    strong: 'Mention shared semantic models and Build permission as the way to reuse one model across teams.',
    learn: { href: '/docs/governance/templates-and-pbids#shared-semantic-models', label: 'Shared semantic models' },
  },

  // ---- Power Query ----
  {
    id: 'query-folding',
    topic: 'Power Query',
    q: 'What is query folding, and how do you check it?',
    a: 'Folding is Power Query translating your steps into the source\'s own query language, so the database does the work. Right-click a step: if View Native Query is available, the query still folds up to that step. Once a step breaks folding, everything after it runs locally.',
    strong: 'Say you put filters and column removal first, and that broken folding is a common cause of a refresh that suddenly got slow.',
    learn: { href: '/docs/power-query/query-folding', label: 'Query folding' },
  },
  {
    id: 'merge-vs-append',
    topic: 'Power Query',
    q: 'What is the difference between Merge and Append?',
    a: 'Merge joins two tables side by side on a key, adding columns, like a SQL join. Append stacks tables with the same columns on top of each other, adding rows, like UNION ALL.',
    strong: 'Name the join kinds (left outer, inner, left anti) and when a left anti join finds missing keys.',
    learn: { href: '/docs/power-query/merge-vs-append', label: 'Merge vs. append' },
  },
  {
    id: 'reference-vs-duplicate',
    topic: 'Power Query',
    q: 'What is the difference between Reference and Duplicate?',
    a: 'Duplicate copies all the steps into a new, independent query. Reference creates a query that starts from the output of the original, so a fix in the original flows through to it.',
    strong: 'Say you reference a cleaned base query instead of duplicating it, so the cleaning logic lives in one place.',
    learn: { href: '/docs/power-query/reference-vs-duplicate', label: 'Reference vs. duplicate' },
  },
  {
    id: 'unpivot',
    topic: 'Power Query',
    q: 'When would you unpivot a table?',
    a: 'When values are spread across columns, such as one column per month. Unpivoting turns them into rows with an attribute column (the month) and a value column, which is the shape a model and DAX work with.',
    strong: 'Mention Unpivot Other Columns, so new month columns are picked up automatically on the next refresh.',
    learn: { href: '/docs/power-query/table-pivot-unpivot', label: 'Pivot and unpivot' },
  },
  {
    id: 'pq-errors',
    topic: 'Power Query',
    q: 'How do you handle errors and nulls in Power Query?',
    a: 'Find the cause first: usually a type change on bad values. Then fix the values (replace, trim, clean), use Replace Errors for known cases, or wrap the expression in try … otherwise to return a fallback. For nulls, replace them deliberately rather than letting them become blanks in the model.',
    strong: 'Say you keep a step that counts or isolates error rows instead of silently removing them.',
    learn: { href: '/docs/power-query/error-handling', label: 'Error handling' },
  },

  // ---- Modeling ----
  {
    id: 'star-schema',
    topic: 'Modeling',
    q: 'What is a star schema, and why does Power BI prefer it?',
    a: 'A central fact table of events (sales, orders) surrounded by dimension tables that describe them (product, customer, date), each related one-to-many to the fact. Filters flow from dimensions to the fact, measures stay simple, and the engine compresses and queries it efficiently.',
    strong: 'Contrast it with one flat table or a snowflake, and say what goes wrong: ambiguous filters and complicated DAX.',
    learn: { href: '/docs/modeling/star-schema', label: 'Star schema' },
  },
  {
    id: 'fact-vs-dimension',
    topic: 'Modeling',
    q: 'What is the difference between a fact table and a dimension table?',
    a: 'Facts are the numbers you aggregate, one row per event at a stated grain, with keys to the dimensions. Dimensions are the attributes you slice and filter by, one row per thing, with a unique key.',
    strong: 'Mention grain: always be able to say what one row of the fact table represents.',
    learn: { href: '/docs/modeling/fact-tables', label: 'Fact tables' },
  },
  {
    id: 'bidirectional',
    topic: 'Modeling',
    q: 'Why should you be careful with bidirectional relationships?',
    a: 'They let filters flow both ways, which can create ambiguous paths between tables, slow queries down, and give results that are hard to explain. Most models only need single-direction filters from dimension to fact.',
    strong: 'Offer the targeted alternative: CROSSFILTER inside one measure instead of a bidirectional relationship on the model.',
    learn: { href: '/docs/modeling/relationships', label: 'Relationships' },
  },
  {
    id: 'inactive-relationship',
    topic: 'Modeling',
    q: 'A fact table has an order date and a ship date. How do you model both?',
    a: 'Relate both to the date table. Only one relationship can be active, so make order date the active one and use USERELATIONSHIP in measures that need ship date.',
    strong: 'Mention the alternative of a second, role-playing date table when users need to slice by both dates at once.',
    learn: { href: '/docs/dax/userelationship', label: 'USERELATIONSHIP' },
  },
  {
    id: 'many-to-many',
    topic: 'Modeling',
    q: 'How do you handle a many-to-many relationship?',
    a: 'Usually with a bridge table between the two tables, holding one row per valid pair, so each side relates one-to-many to the bridge. Power BI also supports many-to-many cardinality directly, but you need to understand how totals behave.',
    strong: 'Explain that totals in many-to-many aren\'t the sum of the rows, because one fact row can belong to several dimension rows.',
    learn: { href: '/docs/modeling/bridge-tables', label: 'Bridge tables' },
  },
  {
    id: 'date-table',
    topic: 'Modeling',
    q: 'Why do you need a date table?',
    a: 'Time intelligence functions need a table with one row per day and no gaps, marked as the date table. It also gives one place for year, quarter, month, and fiscal columns that every fact table shares.',
    strong: 'Say you turn off Auto date/time, which creates a hidden date table for every date column and bloats the model.',
    learn: { href: '/docs/modeling/date-tables', label: 'Date tables' },
  },
  {
    id: 'column-vs-measure',
    topic: 'Modeling',
    q: 'When do you use a calculated column instead of a measure?',
    a: 'A calculated column is computed once per row at refresh and stored, so use it when you need to slice, filter, or group by the value. A measure is computed at query time for whatever filters apply, so use it for anything you aggregate.',
    strong: 'Add that columns cost memory, and that a column is often better created in Power Query or the source.',
    learn: { href: '/docs/dax/calculated-columns', label: 'Calculated columns' },
  },
  {
    id: 'model-size',
    topic: 'Modeling',
    q: 'How would you reduce a model\'s size?',
    a: 'Find the biggest columns first (DAX Studio\'s View Metrics). Then remove unused columns, split date/time into date and time, remove unique IDs nothing uses, reduce decimal precision, and turn off Auto date/time.',
    strong: 'Explain why: the engine compresses by distinct values, so high-cardinality columns take most of the space.',
    learn: { href: '/docs/modeling/model-size', label: 'Model size' },
  },

  // ---- DAX ----
  {
    id: 'row-vs-filter-context',
    topic: 'DAX',
    q: 'What is the difference between row context and filter context?',
    a: 'Row context means "the current row": it exists in calculated columns and inside iterators like SUMX. Filter context is the set of filters on the model (from visuals, slicers, and CALCULATE) that decides which rows a measure sees.',
    strong: 'Say that row context doesn\'t filter anything by itself; it takes CALCULATE (context transition) to turn it into a filter.',
    learn: { href: '/docs/dax/filter-context', label: 'Filter context' },
  },
  {
    id: 'calculate',
    topic: 'DAX',
    q: 'What does CALCULATE do?',
    a: 'It evaluates an expression in a modified filter context: its filter arguments add, replace, or remove filters before the expression runs. Called inside a row context, it also performs context transition, turning the current row into filters.',
    strong: 'Mention that a measure used inside an iterator gets an implicit CALCULATE, which is why measures behave differently from raw expressions there.',
    learn: { href: '/docs/dax/calculate', label: 'CALCULATE' },
  },
  {
    id: 'sum-vs-sumx',
    topic: 'DAX',
    q: 'What is the difference between SUM and SUMX?',
    a: 'SUM adds up one column. SUMX iterates a table, evaluates an expression for each row, and adds the results, so it can do row-by-row math such as quantity times price.',
    strong: 'Note that SUM(column) is just shorthand for SUMX over the table, and that iterators over big tables are a common performance cost.',
    learn: { href: '/docs/dax/sumx', label: 'SUMX' },
  },
  {
    id: 'all-family',
    topic: 'DAX',
    q: 'Explain ALL, ALLEXCEPT, ALLSELECTED, and REMOVEFILTERS.',
    a: 'ALL removes filters from a table or columns. ALLEXCEPT removes all filters on a table except the columns you list. ALLSELECTED keeps the filters from outside the visual, such as slicers, but removes the ones from the visual itself. REMOVEFILTERS is the same as ALL used as a CALCULATE modifier, with a clearer name.',
    strong: 'Use a percent-of-total example: ALL for "of everything", ALLSELECTED for "of what\'s selected".',
    learn: { href: '/docs/dax/filter-functions', label: 'The ALL family' },
  },
  {
    id: 'totals',
    topic: 'DAX',
    q: 'Why doesn\'t a total equal the sum of the rows in a table visual?',
    a: 'The total doesn\'t add the rows. It evaluates the measure again in the total\'s filter context, with every row at once. If the measure reads a single value or tests a condition per row, the total gets a different answer.',
    strong: 'Give the fix, SUMX over VALUES of the grouping column, and say when a non-additive total (a distinct count, an average) is actually correct.',
    learn: { href: '/blog/totals-dont-add-up', label: 'Totals don\'t add up' },
  },
  {
    id: 'variables',
    topic: 'DAX',
    q: 'Why use variables in DAX?',
    a: 'They make a measure readable, let you reuse a result instead of calculating it twice, and make debugging easier because you can return a variable to check it. A variable is evaluated once, where it\'s defined.',
    strong: 'Mention the trap: a variable defined outside CALCULATE isn\'t affected by CALCULATE\'s filters, because it has already been evaluated.',
    learn: { href: '/docs/dax/variables', label: 'Variables' },
  },
  {
    id: 'divide',
    topic: 'DAX',
    q: 'Why use DIVIDE instead of the / operator?',
    a: 'DIVIDE handles division by zero or blank by returning BLANK (or an alternate result you choose), instead of an error or infinity. It\'s shorter and clearer than wrapping / in IF or IFERROR.',
    strong: 'Say that IFERROR hides every error, not just division by zero, which is why DIVIDE is preferred.',
    learn: { href: '/docs/dax/divide', label: 'DIVIDE' },
  },
  {
    id: 'time-intelligence',
    topic: 'DAX',
    q: 'How would you write year-to-date and prior-year measures?',
    a: 'Year to date: CALCULATE([Sales], DATESYTD(\'Date\'[Date])), or TOTALYTD. Prior year: CALCULATE([Sales], SAMEPERIODLASTYEAR(\'Date\'[Date])). Both need a proper date table marked as the date table.',
    strong: 'Mention fiscal years (the year-end argument of DATESYTD) and what happens when the date table has gaps.',
    learn: { href: '/docs/dax/time-intelligence', label: 'Time intelligence' },
  },
  {
    id: 'rankx',
    topic: 'DAX',
    q: 'Your RANKX measure shows 1 on every row. Why?',
    a: 'The table RANKX ranks over is filtered by the current row, so each product is ranked only against itself. Rank over ALL(Product[Product]), or ALLSELECTED if the rank should respect slicers.',
    strong: 'Mention ties and the Dense option, and the RANK function as a newer alternative.',
    learn: { href: '/docs/dax/rankx', label: 'RANKX' },
  },
  {
    id: 'filter-vs-boolean',
    topic: 'DAX',
    q: 'What is the difference between FILTER(Table, …) and a simple filter in CALCULATE?',
    a: 'A simple filter such as Product[Color] = "Red" filters one column and replaces existing filters on it. FILTER(Product, …) iterates the whole table and keeps existing filters. The simple form is usually faster; use FILTER when the condition needs several columns or a measure.',
    strong: 'Mention KEEPFILTERS when you want a simple filter to intersect with existing filters instead of replacing them.',
    learn: { href: '/docs/dax/filter', label: 'FILTER' },
  },

  // ---- Service & security ----
  {
    id: 'rls',
    topic: 'Service & security',
    q: 'How do you implement row-level security?',
    a: 'Create roles in Desktop with a DAX filter on a table, such as Region = "West", or a dynamic filter using USERPRINCIPALNAME() against a user mapping table. Test with View as, publish, and add people or groups to the roles in the service.',
    strong: 'Say that RLS only restricts Viewers: workspace Admins, Members, and Contributors see all the data.',
    learn: { href: '/docs/power-bi-service/security', label: 'Row-level security' },
  },
  {
    id: 'workspace-roles',
    topic: 'Service & security',
    q: 'What are the workspace roles?',
    a: 'Admin manages the workspace and its access. Member can also add people and publish apps. Contributor creates and edits content. Viewer can only view and interact.',
    strong: 'Recommend giving readers access through an app or the Viewer role, and keeping edit roles for the people who build.',
    learn: { href: '/docs/power-bi-service/workspaces#workspace-roles', label: 'Workspace roles' },
  },
  {
    id: 'gateway',
    topic: 'Service & security',
    q: 'When do you need an on-premises data gateway?',
    a: 'When the service has to reach a source it can\'t get to from the cloud: an on-premises SQL Server, a file share, or a database inside a private network. Cloud sources such as SharePoint Online or Azure SQL usually don\'t need one.',
    strong: 'Mention running the gateway on an always-on machine, and gateway clusters for high availability.',
    learn: { href: '/docs/governance/gateway-refresh', label: 'Gateways and refresh' },
  },
  {
    id: 'lifecycle',
    topic: 'Service & security',
    q: 'How do you move changes from development to production?',
    a: 'With deployment pipelines (development, test, and production stages, with rules that switch data sources per stage), or with Git integration and Power BI Projects (.pbip), so changes are reviewed as text before they\'re deployed.',
    strong: 'Mention checking impact analysis before a breaking change to a shared model.',
    learn: { href: '/docs/power-bi-service/deployment-pipelines', label: 'Deployment pipelines' },
  },

  // ---- Scenarios ----
  {
    id: 'slow-report',
    topic: 'Scenarios',
    q: 'A report page takes ten seconds to load. How do you find the cause?',
    a: 'Record the page with Performance Analyzer and look at the slowest visual\'s biggest time. High DAX query time means the measure or model; Direct query means the source; Visual display means too many points; Other means too many visuals queuing on the page. Then fix only that layer and measure again.',
    strong: 'Say you measure before changing anything, and copy the slow query into DAX Studio to time it alone.',
    learn: { href: '/blog/power-bi-report-slow', label: 'Why is my report slow?' },
  },
  {
    id: 'rls-not-working',
    topic: 'Scenarios',
    q: 'RLS works in Desktop, but a user sees all the data in the service. Why?',
    a: 'Most often the user is a workspace Member, Contributor, or Admin, and RLS doesn\'t apply to those roles. Other causes: they aren\'t added to the role in the service, or a dynamic filter compares USERPRINCIPALNAME() with a value in a different format.',
    strong: 'Describe how you\'d check: Test as role in the service, and look at the user\'s workspace role first.',
    learn: { href: '/blog/rls-works-in-desktop-not-in-service', label: 'RLS works in Desktop, not in the service' },
  },
  {
    id: 'refresh-fails',
    topic: 'Scenarios',
    q: 'A refresh works in Desktop but fails in the service. What do you check?',
    a: 'The error message first. Usually it\'s credentials that aren\'t set or have expired in the semantic model\'s settings, a gateway that\'s offline or doesn\'t have the data source, or a file path that only exists on your computer.',
    strong: 'Mention that a local file path (C:\\…) can never refresh from the cloud without a gateway, and that SharePoint or OneDrive avoids it.',
    learn: { href: '/errors', label: 'Error finder' },
  },
  {
    id: 'numbers-differ',
    topic: 'Scenarios',
    q: 'Two reports show different revenue for the same month. How do you investigate?',
    a: 'Check whether they use the same semantic model and the same measure definition. Then compare filters: report, page, and visual filters, slicers, and which date the month comes from (order date or ship date). Then check for rows that don\'t match a dimension and land in Blank.',
    strong: 'Propose the long-term fix: one certified shared semantic model, so there\'s one definition of revenue.',
    learn: { href: '/docs/modeling/referential-integrity', label: 'Missing keys' },
  },
];
