import {
  BestPracticesTabs,
  type BestPracticeRule,
} from "@/components/best-practices-tabs";

const L = "https://learn.microsoft.com/en-us/power-query/best-practices";
const at = (heading: string) =>
  `${L}#${heading
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, "")
    .replace(/ /g, "-")}`;

const RULES: BestPracticeRule[] = [
  {
    short: "Connector",
    title: "Choose the purpose-built connector",
    before: 'Source = Odbc.DataSource("dsn=SalesDb")',
    after: 'Source = Sql.Database("sql01", "Sales")',
    why: "“Choose the purpose-built connector for your data source when one is available.” A dedicated connector is the one built for that source, ahead of generic ODBC or OLE DB.",
    learnTitle: "Choose the right connector",
    learnUrl: at("Choose the right connector"),
    link: { href: "/docs/power-query/sql-database", text: "Sql.Database()" },
  },
  {
    short: "Filter early",
    title: "Filter rows as early as possible",
    before:
      'Source = Sql.Database("sql01", "Sales"),\nOrders = Source{[Schema = "dbo", Item = "Orders"]}[Data],\nAdded = Table.AddColumn(Orders, "Margin", each [Amount] - [Cost]),\nRecent = Table.SelectRows(Added, each [OrderDate] >= #date(2026, 1, 1))',
    after:
      'Source = Sql.Database("sql01", "Sales"),\nOrders = Source{[Schema = "dbo", Item = "Orders"]}[Data],\nRecent = Table.SelectRows(Orders, each [OrderDate] >= #date(2026, 1, 1)),\nAdded = Table.AddColumn(Recent, "Margin", each [Amount] - [Cost])',
    why: "“Filter data as early as possible to reduce the number of rows that Power Query processes in later transformations.” With a folding connector, the filter can be pushed back to the source.",
    learnTitle: "Filter data early to improve performance",
    learnUrl: at("Filter data early to improve performance"),
    link: { href: "/docs/power-query/query-folding", text: "Query folding" },
  },
  {
    short: "Sort last",
    title: "Do expensive operations, such as a sort, last",
    before:
      'Sorted = Table.Sort(Source, {{"Amount", Order.Descending}}),\nFiltered = Table.SelectRows(Sorted, each [Region] = "East")',
    after:
      'Filtered = Table.SelectRows(Source, each [Region] = "East"),\nSorted = Table.Sort(Filtered, {{"Amount", Order.Descending}})',
    why: "A sort must “read all the rows” before it returns any. Filters work in a “streaming” fashion, so doing them first keeps the editor preview fast.",
    learnTitle: "Do expensive operations last",
    learnUrl: at("Do expensive operations last to improve performance"),
    link: { href: "/docs/power-query/table-sort", text: "Table.Sort()" },
  },
  {
    short: "Subset",
    title: "Work against a subset while developing",
    before: "// Every step re-reads 20 million rows in the preview",
    after:
      'Source = Sql.Database("sql01", "Sales"),\nOrders = Source{[Schema = "dbo", Item = "Orders"]}[Data],\n#"Kept First Rows" = Table.FirstN(Orders, 1000)   // remove before you finish',
    why: "Use Keep First Rows while you build the query, then remove that step before finishing, or the model only ever loads 1,000 rows.",
    learnTitle: "Use a data subset while developing a query",
    learnUrl: at("Use a data subset while developing a query"),
    link: {
      href: "/docs/power-query/table-firstn-skip",
      text: "Table.FirstN()",
    },
  },
  {
    short: "Data types",
    title: "Set the correct data type for each column",
    before:
      '// OrderDate is text, so no date filters, no Date.Year, and it loads as text\nSource = Csv.Document(File.Contents("C:\\Data\\orders.csv"))',
    after:
      'Promoted = Table.PromoteHeaders(Source, [PromoteAllScalars = true]),\nTyped = Table.TransformColumnTypes(\n    Promoted,\n    {{"OrderDate", type date}, {"Amount", type number}},\n    "en-US"\n)',
    why: "Types make “type-specific transformations and filters available.” For TXT and CSV files, “it’s important that you set the correct data types.”",
    learnTitle: "Use the correct data types",
    learnUrl: at("Use the correct data types"),
    link: {
      href: "/docs/power-query/table-transformcolumntypes",
      text: "Table.TransformColumnTypes()",
    },
  },
  {
    short: "Profile",
    title: "Profile the data before transforming it",
    before:
      "Column quality, distribution and profile: off\n// The first error turns up at refresh",
    after:
      "View > Column quality, Column distribution, Column profile: on\nStatus bar > Column profiling based on entire data set",
    why: "Turn on the data profiling tools before adding transformations. By default they profile only the first 1,000 rows, so switch to the entire data set for a real check.",
    learnTitle: "Profile and explore your data",
    learnUrl: at("Profile and explore your data"),
    link: {
      href: "/docs/power-query/editor#column-profiling-is-based-on-1000-rows",
      text: "Column profiling",
    },
  },
  {
    short: "Document",
    title: "Give steps and queries meaningful names",
    before:
      '#"Changed Type1" = ...,\n#"Filtered Rows2" = ...,\n#"Added Custom" = ...',
    after:
      '#"Typed columns" = ...,\n#"Orders from 2026" = ...,\n#"Added margin" = ...',
    why: "“Document a Power Query solution by giving steps, queries, and groups meaningful names and descriptions.” Right-click a step for Properties to add a description.",
    learnTitle: "Document your work",
    learnUrl: at("Document your work"),
    link: { href: "/docs/power-query/editor", text: "Power Query Editor" },
  },
  {
    short: "Modules",
    title: "Split a large query into referenced queries",
    before: "Sales   // 38 steps: connect, clean, merge, group, shape",
    after:
      'Sales Raw     // connect and clean (load disabled)\nSales         // = #"Sales Raw", then shape\nSales by Day  // = #"Sales Raw", then group',
    why: "“Split a large Power Query query into smaller referenced queries.” Right-click a step and choose Extract Previous to split there.",
    learnTitle: "Split large queries into modules",
    learnUrl: at("Split large queries into modules"),
    link: {
      href: "/docs/power-query/reference-vs-duplicate",
      text: "Reference vs Duplicate",
    },
  },
  {
    short: "Groups",
    title: "Organize queries into groups",
    before:
      "Queries [14]\n  Sales Raw, Parameter1, fnClean, Sales, Customer, Budget, ...",
    after:
      "Parameters\n  ServerName\nStaging\n  Sales Raw, Customer Raw\nFunctions\n  fnClean\nModel\n  Sales, Customer, Budget",
    why: "“Use groups in the queries pane to keep your work organized.” Groups can be nested, and queries moved between them by drag and drop.",
    learnTitle: "Organize queries into groups",
    learnUrl: at("Organize queries into groups"),
  },
  {
    short: "Future-proof",
    title: "Expect the source to change",
    before:
      '// Breaks when the export changes shape\nTable.FirstN(Source, 120)   // this month had 120 data rows\nTable.RemoveColumns(Source, {"Notes", "Extra1", "Extra2"})',
    after:
      '// Keeps working as rows and columns come and go\nTable.RemoveLastN(Source, 3)   // Remove bottom rows: the 3 footer lines\nTable.SelectColumns(Source, {"Product", "Region", "Amount"})   // Choose columns',
    why: "Design queries “so future refreshes continue to succeed.” Microsoft lists Remove bottom rows, Choose columns, Unpivot only selected columns, and removing error rows from a type conversion.",
    learnTitle: "Future-proof queries",
    learnUrl: at("Future-proof queries"),
    link: {
      href: "/docs/power-query/table-selectcolumns",
      text: "Table.SelectColumns()",
    },
  },
  {
    short: "Parameters",
    title: "Store reused values in parameters",
    before: 'Source = Sql.Database("sql01", "Sales")   // typed into 9 queries',
    after:
      'Source = Sql.Database(ServerName, "Sales")   // ServerName: a parameter',
    why: "“Use Power Query parameters to store and manage values that you can reuse in transformations, data source functions, and custom functions.” Change the server once, in Manage Parameters.",
    learnTitle: "Use parameters",
    learnUrl: at("Use parameters"),
    link: { href: "/docs/power-query/m-language", text: "M language" },
  },
  {
    short: "Functions",
    title: "Turn repeated steps into a custom function",
    before: "// The same 6 cleanup steps pasted into Sales, Returns and Budget",
    after:
      'fnClean = (t as table) as table =>\n    let\n        Trimmed = Table.TransformColumns(t, {{"Product", Text.Trim, type text}}),\n        NoBlanks = Table.SelectRows(Trimmed, each [Product] <> "")\n    in\n        NoBlanks',
    why: "“Create a Power Query custom function when you need to apply the same set of transformations to different queries or values.” Right-click a query and choose Create Function.",
    learnTitle: "Create reusable functions",
    learnUrl: at("Create reusable functions"),
    link: {
      href: "/docs/power-query/custom-functions",
      text: "Custom functions",
    },
  },
];

export function PowerQueryBestPractices() {
  return (
    <BestPracticesTabs
      id="power-query-best-practices"
      heading="Microsoft’s Power Query best practices"
      rules={RULES}
    />
  );
}
