// Model health check rules over a VertiPaq Analyzer (.vpax) export.
// Runs in the browser; the file itself is never uploaded.
// Ported from the askstack engine (askstack/site/public/health-check-rules.js):
// keep the two in step if the rules change.
// Input: DaxVpaView.json (required) and Model.bim (optional), both parsed.

export type Severity = 'high' | 'medium' | 'low';

export interface Finding {
  id: string;
  severity: Severity;
  area: string;
  title: string;
  detail: string;
  fix: string;
  // pbidocs page that explains the problem and the fix
  learn?: string;
  list?: string[];
  saving?: number;
}

export interface HealthReport {
  modelName: string;
  fileName?: string;
  stats: {
    totalSize: number;
    tables: number;
    columns: number;
    measures: number;
    relationships: number;
    rows: number;
    possibleSaving: number;
  };
  score: number;
  grade: string;
  findings: Finding[];
  topTables: { name: string; size: number; rows: number; pct: number }[];
  topColumns: { name: string; size: number; cardinality: number; pct: number }[];
  measures: { table: string; name: string; expression: string; folder: string; description: string }[];
  // Outline sent with "Ask about your model" questions (lib/model-context.ts)
  context?: { text: string; truncated: boolean };
}

const MB = 1024 * 1024;

export function analyzeVpax(view: any, bim: any): HealthReport {
  const tables: any[] = (view.Tables || []).filter((t: any) => !t.IsPrivate);
  const allCols: any[] = view.Columns || [];
  const cols = allCols.filter((c) => !c.IsRowNumber && c.ColumnType !== "RowNumber");
  const measures: any[] = view.Measures || [];
  const rels: any[] = view.Relationships || [];
  const totalSize = sum(tables, "TableSize") || sum(allCols, "TotalSize");
  const tableByName = new Map<string, any>(tables.map((t) => [t.TableName, t]));
  const findings: Finding[] = [];
  const relCols = new Set(rels.flatMap((r) => [r.FromFullColumnName, r.ToFullColumnName]));

  const add = (f: Finding) => findings.push(f);
  const pct = (n: number) => (totalSize ? (100 * n) / totalSize : 0);

  // 1. Relationships with keys that don't match: rows land in (Blank) and totals stop matching
  for (const r of rels) {
    if (!(r.InvalidRows > 0)) continue;
    const from = tableName(r.FromFullColumnName) || r.FromTableName;
    const fromRows = tableByName.get(r.FromTableName)?.RowsCount || 0;
    const share = fromRows ? ` (${fmtPct((100 * r.InvalidRows) / fromRows)} of the table)` : "";
    add({
      id: "ri-" + r.FromFullColumnName,
      learn: "/docs/modeling/referential-integrity",
      severity: "high",
      area: "Wrong numbers",
      title: `${fmtInt(r.InvalidRows)} rows in ${from} don't match ${r.ToTableName}`,
      detail: `${r.FromFullColumnName} has ${fmtInt(r.MissingKeys)} value${r.MissingKeys === 1 ? "" : "s"} that ${r.MissingKeys === 1 ? "doesn't" : "don't"} exist in ${r.ToFullColumnName}. Those ${fmtInt(r.InvalidRows)} rows${share} show up as (Blank) when you slice by ${r.ToTableName}, so per-${r.ToTableName} figures won't add up to the total.`,
      fix: `Add the missing keys to ${r.ToTableName}, or map unknown keys to an "Unknown" member in Power Query, so every row has a match.`,
    });
  }

  // 2. Auto date/time tables
  const autoDate = tables.filter((t) => t.IsLocalDateTable || t.IsTemplateDateTable || /^(LocalDateTable|DateTableTemplate)_/.test(t.TableName));
  const tiAnnotation = (bim?.model?.annotations || []).find((a: any) => a.name === "__PBI_TimeIntelligenceEnabled");
  if (autoDate.length) {
    const size = sum(autoDate, "TableSize");
    add({
      id: "auto-date",
      learn: "/docs/modeling/auto-date-time",
      severity: size > 0.05 * totalSize ? "high" : "medium",
      area: "Size",
      title: `Auto date/time created ${autoDate.length} hidden date table${autoDate.length === 1 ? "" : "s"}`,
      detail: `Power BI adds a hidden calendar for every date column. Here they take ${fmtBytes(size)} (${fmtPct(pct(size))} of the model) and make time intelligence inconsistent.`,
      fix: "Turn off File → Options → Current file → Data load → Auto date/time, and use one marked date table instead.",
      saving: size,
    });
  } else if (tiAnnotation && tiAnnotation.value === "1") {
    add({
      id: "auto-date-on",
      learn: "/docs/modeling/auto-date-time",
      severity: "low",
      area: "Size",
      title: "Auto date/time is switched on",
      detail: "It hasn't created tables yet, but any new date column will get its own hidden calendar.",
      fix: "Turn off File → Options → Current file → Data load → Auto date/time.",
    });
  }

  // 3. Columns not referenced by any measure, relationship or calculated column
  const unref = cols.filter((c) => c.IsReferenced === false && !c.IsKey && c.ColumnType !== "CalculatedTableColumn" && !isAutoDate(c.TableName, autoDate));
  const unrefSize = sum(unref, "TotalSize");
  if (unref.length && unrefSize > 0.02 * totalSize) {
    const top = [...unref].sort((a, b) => b.TotalSize - a.TotalSize).slice(0, 8);
    add({
      id: "unreferenced",
      learn: "/docs/modeling/model-size#remove-unused-columns",
      severity: unrefSize > 0.2 * totalSize ? "high" : "medium",
      area: "Size",
      title: `${unref.length} columns aren't used by any measure or relationship`,
      detail: `Together they take ${fmtBytes(unrefSize)} (${fmtPct(pct(unrefSize))} of the model). Check whether any visual uses them; if not, removing them shrinks the model and speeds up refresh.`,
      fix: "Remove the unused ones in Power Query (Choose Columns) rather than just hiding them.",
      list: top.map((c) => `${c.FullColumnName} · ${fmtBytes(c.TotalSize)}`),
      saving: unrefSize,
    });
  }

  // 4. Date/time columns storing the time part (unused ones are already counted above)
  for (const c of cols) {
    if (c.DataType !== "DateTime" || isAutoDate(c.TableName, autoDate) || unref.includes(c)) continue;
    const rows = tableByName.get(c.TableName)?.RowsCount || 0;
    if (c.ColumnCardinality > 20000 && pct(c.TotalSize) > 1) {
      add({
        id: "datetime-" + c.FullColumnName,
        learn: "/docs/modeling/model-size#split-date-and-time-columns",
        severity: pct(c.TotalSize) > 5 ? "high" : "medium",
        area: "Size",
        title: `${c.FullColumnName} stores date and time together`,
        detail: `It has ${fmtInt(c.ColumnCardinality)} distinct values across ${fmtInt(rows)} rows and takes ${fmtBytes(c.TotalSize)} (${fmtPct(pct(c.TotalSize))} of the model). A date-only column has at most a few thousand.`,
        fix: "Split it into a Date column and, only if you need it, a Time column rounded to the minute or hour.",
        saving: Math.round(c.TotalSize * 0.8),
      });
    }
  }

  // 5. Very large high-cardinality columns (IDs, GUIDs, free text)
  for (const c of cols) {
    if (c.DataType === "DateTime" || isAutoDate(c.TableName, autoDate)) continue;
    const rows = tableByName.get(c.TableName)?.RowsCount || 0;
    if (pct(c.TotalSize) > 10 && rows > 500000 && c.ColumnCardinality > 0.5 * rows && !relCols.has(c.FullColumnName) && c.IsReferenced !== false) {
      add({
        id: "highcard-" + c.FullColumnName,
        learn: "/docs/modeling/model-size#high-cardinality-columns",
        severity: pct(c.TotalSize) > 25 ? "high" : "medium",
        area: "Size",
        title: `${c.FullColumnName} alone is ${fmtPct(pct(c.TotalSize))} of the model`,
        detail: `${fmtInt(c.ColumnCardinality)} distinct values in ${fmtInt(rows)} rows (${fmtBytes(c.TotalSize)}). Near-unique columns such as IDs, GUIDs or free text barely compress.`,
        fix: "Remove it if reports don't need it, or move detail like this to a separate table that only loads when needed.",
      });
    }
  }

  // 6. Relationship design
  const bidi = rels.filter((r) => r.CrossFilteringBehavior === "BothDirections");
  if (bidi.length) {
    add({
      id: "bidi",
      learn: "/docs/modeling/relationships#both-direction-filtering",
      severity: bidi.length > 2 ? "medium" : "low",
      area: "Wrong numbers",
      title: `${bidi.length} relationship${bidi.length === 1 ? " filters" : "s filter"} in both directions`,
      detail: "Two-way filtering can create ambiguous paths, so slicers affect visuals in surprising ways, and it slows queries.",
      fix: "Use single-direction relationships, and turn on two-way filtering inside specific measures with CROSSFILTER only where you need it.",
      list: bidi.map(relLabel),
    });
  }
  const m2m = rels.filter((r) => r.FromCardinalityType === "Many" && r.ToCardinalityType === "Many");
  if (m2m.length) {
    add({
      id: "m2m",
      learn: "/docs/modeling/many-to-many",
      severity: "medium",
      area: "Wrong numbers",
      title: `${m2m.length} many-to-many relationship${m2m.length === 1 ? "" : "s"}`,
      detail: "Totals over many-to-many relationships are not additive, which is a common source of numbers that look wrong.",
      fix: "Check whether a bridge table or a proper one-to-many key would model this better.",
      list: m2m.map(relLabel),
    });
  }
  const related = new Set(rels.flatMap((r) => [r.FromTableName, r.ToTableName]));
  const islands = tables.filter((t) => t.RowsCount > 1 && !related.has(t.TableName) && !isAutoDate(t.TableName, autoDate) && !t.IsHidden && t.RowsCount > 50);
  if (islands.length) {
    add({
      id: "islands",
      learn: "/docs/modeling/relationships#missing-relationships",
      severity: "low",
      area: "Model design",
      title: `${islands.length} table${islands.length === 1 ? " has" : "s have"} no relationships`,
      detail: "Slicers on these tables won't filter anything else, and filters on other tables won't reach them. Fine for parameter tables, a problem for data.",
      fix: "Connect them to the model, or confirm they are meant to stand alone.",
      list: islands.map((t) => `${t.TableName} · ${fmtInt(t.RowsCount)} rows`),
    });
  }

  // 7. Calculated columns on large tables
  const calcBig = cols.filter((c) => c.ColumnType === "Calculated" && (tableByName.get(c.TableName)?.RowsCount || 0) > 1_000_000);
  if (calcBig.length) {
    add({
      id: "calc-cols",
      learn: "/docs/dax/calculated-columns#performance-considerations",
      severity: "low",
      area: "Performance",
      title: `${calcBig.length} calculated column${calcBig.length === 1 ? "" : "s"} on tables over 1M rows`,
      detail: "Calculated columns are computed during refresh, often compress worse than imported columns, and slow refresh on big tables.",
      fix: "Move the logic to Power Query or the source query, or replace it with a measure.",
      list: calcBig.map((c) => `${c.FullColumnName} · ${fmtBytes(c.TotalSize)}`),
    });
  }

  // 8. Measure patterns
  const patterns = [
    { id: "div", test: (e: string) => /[^\/*]\/(?![\/*])/.test(e), learn: "/docs/dax/divide", title: "divide with / instead of DIVIDE", detail: "A / B returns an error or infinity when B is zero or blank.", fix: "Use DIVIDE(A, B), which returns blank instead." },
    { id: "iferror", test: (e: string) => /\b(IFERROR|ISERROR)\s*\(/i.test(e), learn: "/docs/dax/iferror", title: "use IFERROR or ISERROR", detail: "Error handling forces slow, cell-by-cell evaluation.", fix: "Prevent the error instead, for example with DIVIDE or by checking for blanks." },
    { id: "filter-table", test: (e: string) => /\bFILTER\s*\(\s*(?!ALL|VALUES|KEEPFILTERS|ALLSELECTED|ALLNOBLANKROW)'?[\w ]+'?\s*,/i.test(e) && /\bCALCULATE(TABLE)?\s*\(/i.test(e), learn: "/docs/dax/filter#filter-vs-simple-calculate-filters", title: "filter a whole table inside CALCULATE", detail: "FILTER(Table, …) iterates every row of the table and can change the result through context transition.", fix: "Filter the column instead: CALCULATE([Measure], Table[Column] = value)." },
    { id: "all-table", test: (e: string) => /\bALL\s*\(\s*'?[\w ]+'?\s*\)/i.test(e), learn: "/docs/dax/filter-functions#removing-a-single-column-filter", title: "remove every filter from a table with ALL(Table)", detail: "ALL('Table') also removes slicer and page filters on that table, a common reason a percentage ignores your slicers.", fix: "Remove filters from specific columns with ALL(Table[Column]) or ALLEXCEPT, or use ALLSELECTED to respect slicers." },
  ];
  for (const p of patterns) {
    const hits = measures.filter((m) => m.MeasureExpression && p.test(stripDax(m.MeasureExpression)));
    if (!hits.length) continue;
    add({
      id: "measure-" + p.id,
      learn: p.learn,
      severity: p.id === "all-table" || p.id === "filter-table" ? "medium" : "low",
      area: p.id === "all-table" ? "Wrong numbers" : "Measures",
      title: `${hits.length} measure${hits.length === 1 ? "" : "s"} ${p.title}`,
      detail: p.detail,
      fix: p.fix,
      list: hits.slice(0, 10).map((m) => m.FullMeasureName || `[${m.MeasureName}]`),
    });
  }

  // 9. Documentation
  const undocumented = measures.filter((m) => !m.IsHidden && !(m.Description || "").trim());
  if (measures.length >= 5 && undocumented.length > measures.length / 2) {
    add({
      id: "no-descriptions",
      learn: "/docs/dax/measures#descriptions-and-display-folders",
      severity: "low",
      area: "Documentation",
      title: `${undocumented.length} of ${measures.length} measures have no description`,
      detail: "Descriptions show as tooltips in the field list and in Copilot. Without them, colleagues guess what each measure does.",
      fix: "Generate them below, then paste them into each measure's Description property.",
    });
  }
  const noFolder = measures.filter((m) => !(m.DisplayFolder || "").trim());
  if (measures.length >= 20 && noFolder.length > measures.length * 0.7) {
    add({
      id: "no-folders",
      learn: "/docs/dax/measures#descriptions-and-display-folders",
      severity: "low",
      area: "Documentation",
      title: `${noFolder.length} measures aren't in display folders`,
      detail: "With this many measures, a flat list is hard to navigate.",
      fix: "Group them into display folders such as Sales, Margin and Time Intelligence.",
    });
  }

  // Score
  const weights: Record<Severity, number> = { high: 15, medium: 7, low: 2 };
  const score = Math.max(5, 100 - findings.reduce((s, f) => s + weights[f.severity], 0));
  const grade = score >= 90 ? "A" : score >= 75 ? "B" : score >= 60 ? "C" : score >= 40 ? "D" : "E";
  const order: Record<Severity, number> = { high: 0, medium: 1, low: 2 };
  const areaFirst = (f: Finding) => (f.area === "Wrong numbers" ? 0 : 1);
  findings.sort((a, b) => order[a.severity] - order[b.severity] || areaFirst(a) - areaFirst(b) || (b.saving || 0) - (a.saving || 0));

  const saving = findings.reduce((s, f) => s + (f.saving || 0), 0);
  return {
    modelName: modelName(view, bim),
    stats: {
      totalSize,
      tables: tables.filter((t) => !isAutoDate(t.TableName, autoDate)).length,
      columns: cols.length,
      measures: measures.length,
      relationships: rels.length,
      rows: sum(tables, "RowsCount"),
      possibleSaving: Math.min(saving, totalSize),
    },
    score,
    grade,
    findings,
    topTables: [...tables].sort((a, b) => b.TableSize - a.TableSize).slice(0, 6).map((t) => ({ name: t.TableName, size: t.TableSize, rows: t.RowsCount, pct: pct(t.TableSize) })),
    topColumns: [...cols].sort((a, b) => b.TotalSize - a.TotalSize).slice(0, 8).map((c) => ({ name: c.FullColumnName, size: c.TotalSize, cardinality: c.ColumnCardinality, pct: pct(c.TotalSize) })),
    measures: measures.map((m) => ({ table: m.TableName, name: m.MeasureName, expression: (m.MeasureExpression || "").trim(), folder: m.DisplayFolder || "", description: m.Description || "" })),
  };
}


// ---------- helpers ----------
function sum(arr: any[], key: string): number { return arr.reduce((s, x) => s + (Number(x[key]) || 0), 0); }
function isAutoDate(name: string, autoDate: any[]): boolean { return autoDate.some((t) => t.TableName === name); }
function tableName(full: string): string { const m = /^'?([^'[]+)'?\[/.exec(full || ''); return m ? m[1] : ''; }
function relLabel(r: any): string { return `${r.FromFullColumnName} → ${r.ToFullColumnName}`; }
// Power BI Desktop names models with a GUID; only use the name if it reads like one a person chose
function modelName(view: any, bim: any): string {
  const n = bim?.model?.name || bim?.name || '';
  return /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(n) ? '' : n;
}
// Drop comments and string literals so pattern checks don't trip on them
function stripDax(e: string): string { return e.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(--|\/\/)[^\n]*/g, ' ').replace(/"(?:[^"]|"")*"/g, '""').replace(/\[[^\]]*\]/g, '[x]').replace(/'[^']*'/g, 'T'); }
export function fmtInt(n: number): string { return Number(n || 0).toLocaleString('en-US'); }
export function fmtPct(n: number): string { return n >= 10 ? Math.round(n) + '%' : n >= 1 ? n.toFixed(1) + '%' : n > 0 ? '<1%' : '0%'; }
export function fmtBytes(b: number): string {
  if (b >= 1024 * MB) return (b / (1024 * MB)).toFixed(1) + ' GB';
  if (b >= MB) return (b / MB).toFixed(b >= 100 * MB ? 0 : 1) + ' MB';
  return Math.max(1, Math.round(b / 1024)) + ' KB';
}
