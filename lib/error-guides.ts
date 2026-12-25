// The error finder at /errors: every error and symptom guide in content/blog, grouped by
// where the problem shows up, with the phrases that identify it in a pasted message.
// Phrases are lower case and never include names that change per report (columns, tables,
// files). When adding an error post, add it here too.

export type ErrorArea = 'dax' | 'power-query' | 'refresh' | 'model';

export interface ErrorGuide {
  slug: string;
  title: string;
  message: string;
  area: ErrorArea;
  symptom?: boolean;
  phrases: string[];
}

export const AREAS: { id: ErrorArea; title: string; description: string }[] = [
  { id: 'dax', title: 'DAX formulas', description: 'Errors when you write or run a measure, calculated column, or calculated table.' },
  { id: 'power-query', title: 'Power Query', description: 'Errors in the query editor or on refresh, from loading and shaping the data.' },
  { id: 'refresh', title: 'Refresh and the service', description: 'Refreshes that fail or stop in the Power BI service, and Desktop-versus-service differences.' },
  { id: 'model', title: 'Model and visuals', description: 'Relationships, sorting, and visuals that won\'t load or show the wrong number.' },
];

export const ERROR_GUIDES: ErrorGuide[] = [
  // ---- DAX ----
  {
    slug: 'single-value-column-cannot-be-determined',
    title: 'A single value for column cannot be determined',
    message: "A single value for column 'SalesAmount' in table 'FactSales' cannot be determined.",
    area: 'dax',
    phrases: ['a single value for column', 'without specifying an aggregation'],
  },
  {
    slug: 'value-cannot-be-determined-no-current-row-error',
    title: 'The value cannot be determined, no current row',
    message: "The value for 'Sales Amnt' cannot be determined. Either 'Sales Amnt' doesn't exist, or there is no current row for a column named 'Sales Amnt'.",
    area: 'dax',
    phrases: ['no current row for a column named', 'or there is no current row', 'cannot be found or may not be used in this expression'],
  },
  {
    slug: 'table-of-multiple-values-supplied-error',
    title: 'A table of multiple values was supplied',
    message: 'A table of multiple values was supplied where a single value was expected.',
    area: 'dax',
    phrases: ['a table of multiple values was supplied', 'where a single value was expected'],
  },
  {
    slug: 'calculate-true-false-expression-error',
    title: 'A function has been used in a True/False expression',
    message: "A function 'PLACEHOLDER' has been used in a True/False expression that is used as a table filter expression. This is not allowed.",
    area: 'dax',
    phrases: ['has been used in a true/false expression', 'used as a table filter expression'],
  },
  {
    slug: 'dax-comparison-operations-do-not-support-error',
    title: 'Comparison operations do not support comparing values of type',
    message: 'DAX comparison operations do not support comparing values of type Text with values of type Boolean.',
    area: 'dax',
    phrases: ['comparison operations do not support comparing values of type'],
  },
  {
    slug: 'dax-syntax-is-incorrect-error',
    title: "The syntax for '...' is incorrect",
    message: "The syntax for ')' is incorrect. (DAX(SUM(Sales[Amount],))).",
    area: 'dax',
    phrases: ['the syntax for', 'is incorrect'],
  },
  {
    slug: 'variant-data-type-calculated-column-error',
    title: 'Expressions that yield variant data-type',
    message: 'Expressions that yield variant data-type cannot be used to define calculated columns.',
    area: 'dax',
    phrases: ['variant data-type', 'cannot be used to define calculated columns'],
  },
  {
    slug: 'fix-circular-dependency-dax',
    title: 'A circular dependency was detected',
    message: 'A circular dependency was detected: Table[ColumnA], Table[ColumnB], Table[ColumnA].',
    area: 'dax',
    phrases: ['a circular dependency was detected', 'circular dependency'],
  },

  // ---- Power Query ----
  {
    slug: 'column-of-the-table-wasnt-found-error',
    title: "The column of the table wasn't found",
    message: "Expression.Error: The column 'Sales Amount' of the table wasn't found.",
    area: 'power-query',
    phrases: ["of the table wasn't found", 'of the table was not found', 'does not exist in the rowset'],
  },
  {
    slug: 'power-query-expression-error-field-not-found',
    title: "The field of the record wasn't found",
    message: "Expression.Error: The field 'CustomerID' of the record wasn't found.",
    area: 'power-query',
    phrases: ["of the record wasn't found", 'of the record was not found'],
  },
  {
    slug: 'key-didnt-match-any-rows-error',
    title: "The key didn't match any rows in the table",
    message: "Expression.Error: The key didn't match any rows in the table.",
    area: 'power-query',
    phrases: ["the key didn't match any rows", "key didn't match"],
  },
  {
    slug: 'couldnt-convert-to-number-date-error',
    title: "We couldn't convert to Number (or Date)",
    message: "DataFormat.Error: We couldn't convert to Number.",
    area: 'power-query',
    phrases: ["we couldn't convert to", "couldn't convert to number", "couldn't convert to date"],
  },
  {
    slug: 'invalid-cell-value-na-error',
    title: "Invalid cell value '#N/A'",
    message: "DataFormat.Error: Invalid cell value '#N/A'.",
    area: 'power-query',
    phrases: ['invalid cell value', '#n/a'],
  },
  {
    slug: 'cannot-apply-operator-text-number-error',
    title: 'We cannot apply operator & to types Text and Number',
    message: 'Expression.Error: We cannot apply operator & to types Text and Number.',
    area: 'power-query',
    phrases: ['we cannot apply operator', 'to types text and number'],
  },
  {
    slug: 'cannot-convert-list-to-text-error',
    title: 'We cannot convert a value of type List to type Text',
    message: 'Expression.Error: We cannot convert a value of type List to type Text.',
    area: 'power-query',
    phrases: ['value of type list to type text', 'value of type list'],
  },
  {
    slug: 'cannot-convert-null-to-type-table-error',
    title: 'We cannot convert the value null to type Table',
    message: 'Expression.Error: We cannot convert the value null to type Table.',
    area: 'power-query',
    phrases: ['the value null to type table', 'convert the value null'],
  },
  {
    slug: 'too-many-elements-in-enumeration-pivot-error',
    title: 'Too many elements in the enumeration',
    message: 'Expression.Error: There were too many elements in the enumeration to complete the operation.',
    area: 'power-query',
    phrases: ['too many elements in the enumeration'],
  },
  {
    slug: 'not-enough-elements-in-enumeration-error',
    title: "There weren't enough elements in the enumeration",
    message: "Expression.Error: There weren't enough elements in the enumeration to complete the operation.",
    area: 'power-query',
    phrases: ["weren't enough elements in the enumeration", 'not enough elements in the enumeration', "weren't enough elements"],
  },
  {
    slug: 'cyclic-reference-power-query-error',
    title: 'A cyclic reference was encountered during evaluation',
    message: 'Expression.Error: A cyclic reference was encountered during evaluation.',
    area: 'power-query',
    phrases: ['a cyclic reference was encountered', 'cyclic reference'],
  },
  {
    slug: 'web-contents-failed-to-get-contents-error',
    title: 'Web.Contents failed to get contents (404, 401, 403, 429)',
    message: "DataSource.Error: Web.Contents failed to get contents from 'https://contoso.sharepoint.com/sites/Finance/Shared Documents/Budget.xlsx?web=1' (404): Not Found",
    area: 'power-query',
    phrases: ['web.contents failed to get contents', 'access to the resource is forbidden', '(404): not found', '(401): unauthorized', '(429)', 'failed to get contents'],
  },
  {
    slug: 'm-syntax-error-token-comma-expected',
    title: 'Token Comma expected (and Token Eof expected)',
    message: 'Expression.SyntaxError: Token Comma expected.',
    area: 'power-query',
    phrases: ['expression.syntaxerror', 'token comma expected', 'token eof expected', 'token rightbrace expected', 'token rightparen expected'],
  },
  {
    slug: 'import-matches-no-exports-error',
    title: 'The import matches no exports',
    message: 'Expression.Error: The import Table.Selectrows matches no exports. Did you miss a module reference?',
    area: 'power-query',
    phrases: ['matches no exports', 'did you miss a module reference'],
  },
  {
    slug: 'formula-firewall-privacy-level-error',
    title: 'Formula.Firewall: rebuild this data combination',
    message: "Formula.Firewall: Query 'Orders' (step 'Added Custom') references other queries or steps, so it may not directly access a data source. Please rebuild this data combination.",
    area: 'power-query',
    phrases: ['formula.firewall', 'rebuild this data combination', 'may not directly access a data source'],
  },
  {
    slug: 'could-not-find-file-error',
    title: 'DataSource.Error: Could not find file',
    message: "DataSource.Error: Could not find file 'C:\\Users\\analyst\\Downloads\\Sales.xlsx'.",
    area: 'power-query',
    phrases: ['could not find file', 'could not find a part of the path', 'datasource.notfound'],
  },
  {
    slug: 'external-table-not-in-expected-format-error',
    title: 'External table is not in the expected format',
    message: 'DataFormat.Error: External table is not in the expected format.',
    area: 'power-query',
    phrases: ['external table is not in the expected format'],
  },
  {
    slug: 'ole-db-odbc-connection-error',
    title: 'OLE DB or ODBC error',
    message: 'DataSource.Error: ODBC: ERROR [HYT00] [Microsoft][ODBC Driver Manager] Timeout expired.',
    area: 'power-query',
    // Power BI wraps many other errors in "OLE DB or ODBC error: [...]", so keep these phrases short
    // enough that the wrapped error's own guide ranks first.
    phrases: ['ole db or odbc', 'odbc driver', 'hyt00'],
  },

  // ---- Refresh and the service ----
  {
    slug: 'refresh-credentials-invalid-error',
    title: 'The credentials provided for the data source are invalid',
    message: "Your data source can't be refreshed because the credentials are invalid. Please update your credentials and try again.",
    area: 'refresh',
    phrases: ['credentials are invalid', 'credentials provided for the data source', 'update your credentials'],
  },
  {
    slug: 'gateway-offline-refresh-error',
    title: 'The gateway is either offline or could not be reached',
    message: 'Unable to connect to the data source. The gateway is either offline or could not be reached.',
    area: 'refresh',
    phrases: ['the gateway is either offline', 'could not be reached', 'gateway'],
  },
  {
    slug: 'data-source-timed-out-refresh-error',
    title: 'Before the data import finished, its data source timed out',
    message: 'Before the data import for Sales finished, its data source timed out. Double-check whether that data source can process import queries, and if it can, try again.',
    area: 'refresh',
    phrases: ['its data source timed out', 'can process import queries', 'timed out', 'timeout'],
  },
  {
    slug: 'database-exceeds-maximum-size-limit-error',
    title: 'Database exceeds the maximum size limit on disk',
    message: "Database '38d1b9f6-...' exceeds the maximum size limit on disk; the size of the database to be loaded or committed is 1395864371 bytes, and the valid size limit is 1073741824 bytes.",
    area: 'refresh',
    phrases: ['exceeds the maximum size limit', 'the valid size limit is', 'size limit'],
  },
  {
    slug: 'gateway-uncompressed-data-exceeded-limit-error',
    title: 'Uncompressed data on the gateway client has exceeded limit',
    message: 'The received uncompressed data on the gateway client has exceeded limit.',
    area: 'refresh',
    phrases: ['uncompressed data on the gateway client', 'has exceeded limit', 'uncompressed data'],
  },
  {
    slug: 'resource-governing-not-enough-memory-refresh-error',
    title: "Resource Governing: there wasn't enough memory",
    message: "Resource Governing: This operation was canceled because there wasn't enough memory to finish running it.",
    area: 'refresh',
    phrases: ['resource governing', "there wasn't enough memory to finish", 'consumed memory', 'memory limit'],
  },
  {
    slug: 'dynamic-data-source-refresh-error',
    title: "This dataset includes a dynamic data source and won't be refreshed",
    message: "This dataset includes a dynamic data source. Since dynamic data sources aren't refreshed in the Power BI service, this dataset won't be refreshed.",
    area: 'refresh',
    phrases: ['dynamic data source', "dynamic data sources aren't refreshed"],
  },
  {
    slug: 'web-contents-literal-string-parameter-error',
    title: "Web.Contents with a dynamic URL won't refresh",
    message: 'Web.Contents builds its URL from a parameter or a column, and the service refuses to schedule a refresh.',
    area: 'refresh',
    symptom: true,
    phrases: ['web.contents', 'dynamic data source', 'relativepath'],
  },
  {
    slug: 'scheduled-refresh-turned-off',
    title: 'Scheduled refresh turned itself off',
    message: "The report still shows last week's numbers, and the scheduled refresh toggle is off. Nobody turned it off.",
    area: 'refresh',
    symptom: true,
    phrases: ['scheduled refresh', 'turned off', 'disabled'],
  },
  {
    slug: 'refresh-suddenly-slow-query-folding-broke',
    title: 'Refresh suddenly got much slower',
    message: 'Last week: refresh in 8 seconds. This week: refresh in 6 minutes.',
    area: 'refresh',
    symptom: true,
    phrases: ['query folding', 'refresh is slow', 'slower', 'takes too long', 'refresh in'],
  },
  {
    slug: 'rls-works-in-desktop-not-in-service',
    title: 'Row-level security works in Desktop but not in the service',
    message: 'Desktop, View as Roles: filtered correctly. Service, same report, real user: sees all the data.',
    area: 'refresh',
    symptom: true,
    phrases: ['row-level security', 'rls', 'view as roles', 'sees all the data'],
  },

  // ---- Model and visuals ----
  {
    slug: 'column-contains-duplicate-value-error',
    title: 'Column contains a duplicate value',
    message: "The column 'ProductKey' in table 'DimProduct' contains a duplicate value '1001', and this is not allowed for columns on the \"one\" side of a many-to-one relationship.",
    area: 'model',
    phrases: ['contains a duplicate value', 'one" side of a many-to-one relationship', 'many-to-one relationship'],
  },
  {
    slug: 'direct-active-relationship-ambiguity-error',
    title: "You can't create a direct active relationship",
    message: "You can't create a direct active relationship between Sales and Region because an active set of indirect relationships already exists between these tables.",
    area: 'model',
    phrases: ['direct active relationship', 'set of indirect relationships already exists'],
  },
  {
    slug: 'sort-by-column-more-than-one-value-error',
    title: "Sort by column: there can't be more than one value",
    message: "We can't sort the 'Month' column by 'YearMonth'. There can't be more than one value in 'YearMonth' for the same value in 'Month'.",
    area: 'model',
    phrases: ["we can't sort the", "there can't be more than one value in", 'sort by column'],
  },
  {
    slug: 'couldnt-load-data-for-this-visual',
    title: "Couldn't load the data for this visual",
    message: "Couldn't load the data for this visual",
    area: 'model',
    phrases: ["couldn't load the data for this visual", "couldn't load the data"],
  },
  {
    slug: 'visual-has-exceeded-available-resources-error',
    title: 'Visual has exceeded the available resources',
    message: 'Visual has exceeded the available resources.',
    area: 'model',
    phrases: ['exceeded the available resources'],
  },
  {
    slug: 'not-enough-memory-power-bi-desktop',
    title: "There isn't enough memory to complete this operation",
    message: "There isn't enough memory to complete this operation. Please close some applications and try again.",
    area: 'model',
    phrases: ["there isn't enough memory", 'not enough memory', 'enough memory to complete'],
  },
  {
    slug: 'connect-power-bi-to-postgresql',
    title: 'Connecting Power BI to PostgreSQL fails',
    message: 'The data is in PostgreSQL, the report is in Power BI, and the connection fails with a certificate error.',
    area: 'power-query',
    symptom: true,
    phrases: ['postgresql', 'postgres', 'remote certificate is invalid', 'according to the validation procedure', 'password authentication failed for user', 'npgsql', 'supabase'],
  },
  {
    slug: 'aws-costs-in-power-bi',
    title: 'No AWS cost connector in Power BI',
    message: 'Finance wants AWS spend in the same Power BI report as everything else, and there\'s no AWS connector to pick.',
    area: 'power-query',
    symptom: true,
    phrases: ['aws cost', 'aws spend', 'aws billing', 'aws connector', 'focus export', 'cost and usage report'],
  },
  {
    slug: 'power-bi-report-slow',
    title: 'The report is slow',
    message: 'Every click on the slicer, the visuals spin for ten seconds. Nobody knows if it\'s the DAX, the data, or Power BI.',
    area: 'model',
    symptom: true,
    phrases: ['report is slow', 'report is so slow', 'report so slow', 'dashboard is slow', 'so slow to load', 'visuals are slow', 'visuals spin', 'takes forever to load', 'page is slow', 'slow to load'],
  },
  {
    slug: 'totals-dont-add-up',
    title: "Totals don't add up",
    message: "Every row in the table is right. The total underneath isn't the sum of them, and nobody can explain the number.",
    area: 'model',
    symptom: true,
    phrases: ["total doesn't add up", "totals don't add up", "isn't the sum", 'total is wrong', 'total row'],
  },
];

// Straight quotes, lower case, single spaces: the form the phrases are written in.
export function normalizeMessage(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u2018\u2019\u02bc]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface ErrorMatch {
  guide: ErrorGuide;
  score: number;
}

// Each phrase found in the pasted text scores its length, so a distinctive phrase outweighs a
// generic one. Guides scoring well below the best match are dropped.
export function findErrorGuides(text: string): ErrorMatch[] {
  const t = normalizeMessage(text);
  if (t.length < 4) return [];
  const scored = ERROR_GUIDES.map((guide) => ({
    guide,
    score: guide.phrases.reduce((s, p) => (t.includes(p) ? s + p.length : s), 0),
  })).filter((m) => m.score > 0);
  if (!scored.length) return [];
  const best = Math.max(...scored.map((m) => m.score));
  return scored.filter((m) => m.score >= best * 0.4).sort((a, b) => b.score - a.score);
}
