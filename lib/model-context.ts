// Builds a compact text outline of a Power BI model from a VertiPaq Analyzer
// (.vpax) export, for "Ask about your model". Runs in the browser: only this
// outline (names, types, relationships and formulas, never table rows) is sent
// with a question. Input: DaxVpaView.json, parsed.

// Must match MAX_CONTEXT_LENGTH in functions/api/ask-model.ts.
export const MAX_CONTEXT_LENGTH = 90_000;
const MAX_EXPRESSION = 1500;

const oneLine = (s: unknown) => String(s ?? '').replace(/\s+/g, ' ').trim();
const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n) + ' …(cut)' : s);

function cardinality(type: unknown): string {
  return /many/i.test(String(type)) ? '*' : '1';
}

export function buildModelContext(view: any): { text: string; truncated: boolean } {
  const tables: any[] = (view.Tables || []).filter((t: any) => !t.IsPrivate && !t.IsLocalDateTable && !t.IsTemplateDateTable);
  const tableNames = new Set(tables.map((t) => t.TableName));
  const cols: any[] = (view.Columns || []).filter(
    (c: any) => tableNames.has(c.TableName) && !c.IsRowNumber && c.ColumnType !== 'RowNumber',
  );
  const rels: any[] = (view.Relationships || []).filter(
    (r: any) => tableNames.has(r.FromTableName) && tableNames.has(r.ToTableName),
  );
  const measures: any[] = view.Measures || [];

  const L: string[] = [];
  L.push('## Tables and columns');
  for (const t of tables) {
    L.push(`\n'${t.TableName}' (${Number(t.RowsCount || 0).toLocaleString('en-US')} rows${t.IsHidden ? ', hidden' : ''})`);
    for (const c of cols.filter((c) => c.TableName === t.TableName)) {
      const bits = [c.DataType, `${Number(c.ColumnCardinality || 0).toLocaleString('en-US')} distinct`];
      if (c.IsHidden) bits.push('hidden');
      if (c.IsKey) bits.push('key');
      if (c.SortByColumnName) bits.push(`sorted by ${c.SortByColumnName}`);
      let line = `- [${c.ColumnName}] ${bits.filter(Boolean).join(', ')}`;
      if (c.ColumnExpression) line += ` = ${clip(oneLine(c.ColumnExpression), MAX_EXPRESSION)}`;
      L.push(line);
    }
  }

  L.push('\n## Relationships (from many side to one side)');
  if (!rels.length) L.push('None.');
  for (const r of rels) {
    const bits = [
      `${cardinality(r.FromCardinalityType)}:${cardinality(r.ToCardinalityType)}`,
      /both/i.test(String(r.CrossFilteringBehavior)) ? 'filters both ways' : 'single direction',
    ];
    if (r.IsActive === false) bits.push('INACTIVE');
    if (r.InvalidRows > 0) bits.push(`${Number(r.InvalidRows).toLocaleString('en-US')} rows with no match`);
    L.push(`- ${r.FromFullColumnName} -> ${r.ToFullColumnName} (${bits.join(', ')})`);
  }

  const head = L.join('\n');
  const M: string[] = ['\n## Measures'];
  let truncated = false;
  let used = head.length + 20;
  for (const m of measures) {
    let line = `- '${m.TableName}'[${m.MeasureName}]`;
    if (m.DisplayFolder) line += ` (folder: ${m.DisplayFolder})`;
    if (m.FormatString) line += ` (format: ${m.FormatString})`;
    line += ` = ${clip(oneLine(m.MeasureExpression), MAX_EXPRESSION)}`;
    if (used + line.length > MAX_CONTEXT_LENGTH - 200) {
      truncated = true;
      break;
    }
    used += line.length + 1;
    M.push(line);
  }
  if (!measures.length) M.push('None.');
  if (truncated) M.push(`(Only ${M.length - 1} of ${measures.length} measures fit; the rest were left out.)`);

  const text = (head + '\n' + M.join('\n')).slice(0, MAX_CONTEXT_LENGTH);
  return { text, truncated: truncated || text.length >= MAX_CONTEXT_LENGTH };
}
