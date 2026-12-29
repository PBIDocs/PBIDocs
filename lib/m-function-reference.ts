// The Power Query M function reference at /m-functions. Only functions with a PBIDocs explanation
// are listed, each linking to its page or to the section that covers it. Adding a Power Query page
// about a function? Add it here; `npm run check:function-reference` fails if one isn't listed.

import type { ReferenceFunction } from '@/lib/dax-function-reference';

export type MCategory =
  | 'Table'
  | 'Merge and combine'
  | 'Text'
  | 'List'
  | 'Date and time'
  | 'Number'
  | 'Type and value'
  | 'Errors'
  | 'Sources'
  | 'Functions and each';

export const M_CATEGORIES: MCategory[] = [
  'Table',
  'Merge and combine',
  'Text',
  'List',
  'Date and time',
  'Number',
  'Type and value',
  'Errors',
  'Sources',
  'Functions and each',
];

const P = '/docs/power-query';

export const M_FUNCTIONS: ReferenceFunction<MCategory>[] = [
  // Table
  { name: 'Table.SelectRows', category: 'Table', syntax: 'Table.SelectRows(Table, Condition)', description: 'Keeps the rows where a condition is true: the Filter Rows step.', href: `${P}/table-selectrows` },
  { name: 'Table.SelectColumns', category: 'Table', syntax: 'Table.SelectColumns(Table, Columns, [MissingField])', description: 'Keeps only the listed columns, and what happens when one is missing.', href: `${P}/table-selectcolumns` },
  { name: 'Table.RemoveColumns', category: 'Table', syntax: 'Table.RemoveColumns(Table, Columns, [MissingField])', description: 'Drops columns. Errors on a missing column unless told otherwise.', href: `${P}/table-selectcolumns#missingfieldignore-and-missingfieldusenull` },
  { name: 'Table.RenameColumns', category: 'Table', syntax: 'Table.RenameColumns(Table, Renames, [MissingField])', description: 'Renames columns, with the same MissingField option.', href: `${P}/table-selectcolumns#missingfieldignore-and-missingfieldusenull` },
  { name: 'Table.TransformColumnTypes', category: 'Table', syntax: 'Table.TransformColumnTypes(Table, TypeTransformations, [Culture])', description: 'The Changed Type step, and the culture argument that decides how dates and decimals parse.', href: `${P}/table-transformcolumntypes` },
  { name: 'Table.TransformColumns', category: 'Table', syntax: 'Table.TransformColumns(Table, TransformOperations, ...)', description: 'Changes the values of a column in place, such as trimming or rounding.', href: `${P}/table-transformcolumns` },
  { name: 'Table.AddColumn', category: 'Table', syntax: 'Table.AddColumn(Table, NewColumnName, ColumnGenerator, [ColumnType])', description: 'Adds a calculated column, and why the column type argument matters.', href: `${P}/table-addcolumn` },
  { name: 'Table.AddIndexColumn', category: 'Table', syntax: 'Table.AddIndexColumn(Table, NewColumnName, [InitialValue], [Increment])', description: 'A row number column. Starts at 0 unless you say otherwise.', href: `${P}/table-addindexcolumn` },
  { name: 'Table.Group', category: 'Table', syntax: 'Table.Group(Table, Key, AggregatedColumns, [GroupKind])', description: 'Group By: one row per key with sums, counts, or nested tables.', href: `${P}/table-group` },
  { name: 'Table.Sort', category: 'Table', syntax: 'Table.Sort(Table, ComparisonCriteria)', description: 'Sorts by one or more columns, and why text numbers sort 1, 10, 2.', href: `${P}/table-sort` },
  { name: 'Table.Distinct', category: 'Table', syntax: 'Table.Distinct(Table, [EquationCriteria])', description: 'Removes duplicate rows, keeping the first row of each.', href: `${P}/table-distinct` },
  { name: 'Table.FirstN', category: 'Table', syntax: 'Table.FirstN(Table, CountOrCondition)', description: 'The first N rows, or rows while a condition holds, which is not a filter.', href: `${P}/table-firstn-skip` },
  { name: 'Table.PromoteHeaders', category: 'Table', syntax: 'Table.PromoteHeaders(Table, [Options])', description: 'Makes the first row the column names. Dates in it are skipped unless PromoteAllScalars.', href: `${P}/table-promoteheaders-filldown#tablepromoteheaders-the-first-row-becomes-column-names` },
  { name: 'Table.DemoteHeaders', category: 'Table', syntax: 'Table.DemoteHeaders(Table)', description: 'Moves the column names back down into the first row.', href: `${P}/table-promoteheaders-filldown#tablepromoteheaders-the-first-row-becomes-column-names` },
  { name: 'Table.FillDown', category: 'Table', syntax: 'Table.FillDown(Table, Columns)', description: 'Copies a group label into the null cells below it. Empty text is not null.', href: `${P}/table-promoteheaders-filldown#tablefilldown-only-null-is-empty` },
  { name: 'Table.FillUp', category: 'Table', syntax: 'Table.FillUp(Table, Columns)', description: 'Copies the next value up into the null cells above it.', href: `${P}/table-promoteheaders-filldown#tablefilldown-only-null-is-empty` },
  { name: 'Table.RowCount', category: 'Table', syntax: 'Table.RowCount(Table)', description: 'The number of rows in a table.', href: `${P}/list-sum-max-count#aggregating-a-whole-column` },
  { name: 'Table.ReorderColumns', category: 'Table', syntax: 'Table.ReorderColumns(Table, ColumnOrder, [MissingField])', description: 'The step a column drag writes, and why it breaks when a column is removed.', href: `${P}/table-selectcolumns#tablereordercolumns-the-same-option-for-column-order` },
  { name: 'Table.DuplicateColumn', category: 'Table', syntax: 'Table.DuplicateColumn(Table, ColumnName, NewColumnName, [ColumnType])', description: 'Copies a column with its type, to transform the copy.', href: `${P}/table-addcolumn#tableduplicatecolumn-a-copy-to-change` },
  { name: 'Table.Profile', category: 'Table', syntax: 'Table.Profile(Table, [AdditionalAggregates])', description: 'Min, max, nulls and distinct counts per column, over every row.', href: `${P}/editor#tableprofile-the-profile-as-a-query` },
  { name: 'Table.Skip', category: 'Table', syntax: 'Table.Skip(Table, [CountOrCondition])', description: 'Skips the first N rows, such as junk header lines in an export.', href: `${P}/table-firstn-skip` },
  { name: 'Table.SplitColumn', category: 'Table', syntax: 'Table.SplitColumn(Table, SourceColumn, Splitter, [ColumnNames], ...)', description: 'Splits one column into several by delimiter or position.', href: `${P}/table-splitcolumn-combinecolumns` },
  { name: 'Table.CombineColumns', category: 'Table', syntax: 'Table.CombineColumns(Table, SourceColumns, Combiner, Column)', description: 'Merges columns into one with a separator.', href: `${P}/table-splitcolumn-combinecolumns#tablecombinecolumns-the-reverse-with-no-ambiguity` },
  { name: 'Table.Unpivot', category: 'Table', syntax: 'Table.Unpivot(Table, Pivots, AttributeColumn, ValueColumn)', description: 'Turns month or year columns into rows: wide to long.', href: `${P}/table-pivot-unpivot` },
  { name: 'Table.UnpivotOtherColumns', category: 'Table', syntax: 'Table.UnpivotOtherColumns(Table, PivotColumns, AttributeColumn, ValueColumn)', description: 'Unpivots everything except the listed columns, so new columns are picked up.', href: `${P}/table-pivot-unpivot#unpivot-columns-vs-unpivot-other-columns` },
  { name: 'Table.Pivot', category: 'Table', syntax: 'Table.Pivot(Table, PivotValues, AttributeColumn, ValueColumn, [AggregationFunction])', description: 'Turns row values into columns: long to wide.', href: `${P}/table-pivot-unpivot#tablepivot-long-to-wide` },
  { name: 'Table.ReplaceValue', category: 'Table', syntax: 'Table.ReplaceValue(Table, OldValue, NewValue, Replacer, ColumnsToSearch)', description: 'Replace Values, whole-cell or part of the text.', href: `${P}/table-replacevalue` },
  { name: 'Table.Buffer', category: 'Table', syntax: 'Table.Buffer(Table)', description: 'Holds a table in memory. When it helps, and why it stops folding.', href: `${P}/table-buffer` },

  // Merge and combine
  { name: 'Table.NestedJoin', category: 'Merge and combine', syntax: 'Table.NestedJoin(Table1, Key1, Table2, Key2, NewColumnName, [JoinKind])', description: 'Merge Queries: matching rows from another table as a nested column.', href: `${P}/merge-queries` },
  { name: 'Table.ExpandTableColumn', category: 'Merge and combine', syntax: 'Table.ExpandTableColumn(Table, Column, ColumnNames, [NewColumnNames])', description: 'Expands the nested column after a merge into ordinary columns.', href: `${P}/merge-queries` },
  { name: 'Table.ExpandRecordColumn', category: 'Merge and combine', syntax: 'Table.ExpandRecordColumn(Table, Column, FieldNames, [NewColumnNames])', description: 'Turns a column of records (nested JSON) into one column per field.', href: `${P}/table-expandrecordcolumn` },
  { name: 'Table.ExpandListColumn', category: 'Merge and combine', syntax: 'Table.ExpandListColumn(Table, Column)', description: 'One row per list item, repeating every other column, totals included.', href: `${P}/table-expandrecordcolumn#tableexpandlistcolumn-one-row-per-item` },
  { name: 'Table.Join', category: 'Merge and combine', syntax: 'Table.Join(Table1, Key1, Table2, Key2, [JoinKind], [JoinAlgorithm])', description: 'A flat join with no expand step. Defaults to inner, unlike Merge Queries.', href: `${P}/merge-queries#tablejoin-the-flat-alternative` },
  { name: 'Table.Combine', category: 'Merge and combine', syntax: 'Table.Combine(Tables, [Columns])', description: 'Append Queries: stacks tables, matching columns by name.', href: `${P}/merge-vs-append` },

  // Text
  { name: 'Text.Trim', category: 'Text', syntax: 'Text.Trim(Text, [TrimChars])', description: "Removes leading and trailing spaces, and the characters it doesn't catch.", href: `${P}/text-trim-upper-lower` },
  { name: 'Text.Upper', category: 'Text', syntax: 'Text.Upper(Text, [Culture])', description: 'Upper case, often used to compare text without case.', href: `${P}/text-trim-upper-lower#textupper--textlower-for-comparison-not-just-display` },
  { name: 'Text.Lower', category: 'Text', syntax: 'Text.Lower(Text, [Culture])', description: 'Lower case.', href: `${P}/text-trim-upper-lower#textupper--textlower-for-comparison-not-just-display` },
  { name: 'Text.Start', category: 'Text', syntax: 'Text.Start(Text, Count)', description: 'The first characters of a text, like LEFT in Excel.', href: `${P}/text-substring-functions` },
  { name: 'Text.End', category: 'Text', syntax: 'Text.End(Text, Count)', description: 'The last characters of a text, like RIGHT in Excel.', href: `${P}/text-substring-functions` },
  { name: 'Text.Middle', category: 'Text', syntax: 'Text.Middle(Text, Start, [Count])', description: 'Characters from the middle, counting from 0, not 1.', href: `${P}/text-substring-functions#textmiddle-zero-indexed-starting-position` },
  { name: 'Text.Length', category: 'Text', syntax: 'Text.Length(Text)', description: 'The number of characters in a text.', href: `${P}/text-substring-functions#textlength-combining-with-a-variable-end-position` },
  { name: 'Text.Split', category: 'Text', syntax: 'Text.Split(Text, Separator)', description: 'Splits a text into a list at each separator.', href: `${P}/text-split-combine` },
  { name: 'Text.Combine', category: 'Text', syntax: 'Text.Combine(Texts, [Separator])', description: 'Joins a list of texts into one, with a separator.', href: `${P}/text-split-combine#textcombine-many-values-into-one` },
  { name: 'Text.Contains', category: 'Text', syntax: 'Text.Contains(Text, Substring, [Comparer])', description: 'Whether a text contains another. Case-sensitive by default.', href: `${P}/text-contains-replace` },
  { name: 'Text.Replace', category: 'Text', syntax: 'Text.Replace(Text, Old, New)', description: 'Replaces every occurrence of one text with another.', href: `${P}/text-contains-replace#textreplace-substring-swap` },

  // List
  { name: 'List.Sum', category: 'List', syntax: 'List.Sum(List, [Precision])', description: 'Adds the non-null values. Unlike +, one null doesn’t make the total null.', href: `${P}/list-sum-max-count#adding-across-columns--vs-listsum` },
  { name: 'List.Average', category: 'List', syntax: 'List.Average(List, [Precision])', description: 'The average of numbers, dates or durations. Null for an empty list.', href: `${P}/list-sum-max-count#empty-lists-and-all-null-lists` },
  { name: 'List.Max', category: 'List', syntax: 'List.Max(List, [Default], [ComparisonCriteria], [IncludeNulls])', description: 'The largest item, such as the latest date. Pass a default for an empty list.', href: `${P}/list-sum-max-count#empty-lists-and-all-null-lists` },
  { name: 'List.Min', category: 'List', syntax: 'List.Min(List, [Default], [ComparisonCriteria], [IncludeNulls])', description: 'The smallest item, with the same default argument.', href: `${P}/list-sum-max-count#empty-lists-and-all-null-lists` },
  { name: 'List.Count', category: 'List', syntax: 'List.Count(List)', description: 'The number of items in a list.', href: `${P}/list-sum-max-count#empty-lists-and-all-null-lists` },
  { name: 'List.NonNullCount', category: 'List', syntax: 'List.NonNullCount(List)', description: 'The number of items that aren’t null, such as customers with an email.', href: `${P}/list-sum-max-count#empty-lists-and-all-null-lists` },
  { name: 'List.Select', category: 'List', syntax: 'List.Select(List, Selection)', description: 'Keeps the list items that match a condition.', href: `${P}/m-language` },
  { name: 'List.Distinct', category: 'List', syntax: 'List.Distinct(List, [EquationCriteria])', description: 'Removes duplicates, keeping "ABC" and "abc" apart unless told not to.', href: `${P}/list-distinct-contains` },
  { name: 'List.Contains', category: 'List', syntax: 'List.Contains(List, Value, [EquationCriteria])', description: 'Whether a list contains a value. Case-sensitive by default.', href: `${P}/list-distinct-contains` },
  { name: 'List.Transform', category: 'List', syntax: 'List.Transform(List, Transform)', description: 'Applies a function to every item of a list.', href: `${P}/list-transform` },
  { name: 'List.Accumulate', category: 'List', syntax: 'List.Accumulate(List, Seed, Accumulator)', description: 'Walks a list carrying a running value: M\u2019s general-purpose loop.', href: `${P}/list-accumulate` },
  { name: 'List.Generate', category: 'List', syntax: 'List.Generate(Initial, Condition, Next, [Selector])', description: 'Builds a list step by step, such as paging through an API.', href: `${P}/list-generate` },
  { name: 'Comparer.OrdinalIgnoreCase', category: 'List', syntax: 'Comparer.OrdinalIgnoreCase', description: 'Makes List.Distinct, List.Contains and Text.Contains ignore case.', href: `${P}/list-distinct-contains#the-fix-comparerordinalignorecase` },

  // Date and time
  { name: 'Date.Year', category: 'Date and time', syntax: 'Date.Year(DateTime)', description: 'The year of a date. Date.Month and Date.Day work the same way.', href: `${P}/date-functions` },
  { name: 'Date.Month', category: 'Date and time', syntax: 'Date.Month(DateTime)', description: 'The month number of a date, 1 to 12.', href: `${P}/date-functions` },
  { name: 'Date.Day', category: 'Date and time', syntax: 'Date.Day(DateTime)', description: 'The day of the month.', href: `${P}/date-functions` },
  { name: 'Date.StartOfMonth', category: 'Date and time', syntax: 'Date.StartOfMonth(DateTime)', description: 'The first day of the month: a month key that sorts as a date.', href: `${P}/date-functions#start-and-end-of-a-month-quarter-or-week` },
  { name: 'Date.EndOfMonth', category: 'Date and time', syntax: 'Date.EndOfMonth(DateTime)', description: 'The last day of the month, or its last tick when there is a time.', href: `${P}/date-functions#start-and-end-of-a-month-quarter-or-week` },
  { name: 'Date.StartOfWeek', category: 'Date and time', syntax: 'Date.StartOfWeek(DateTime, [FirstDayOfWeek])', description: 'The start of the week. Pass Day.Monday rather than rely on the default.', href: `${P}/date-functions#start-and-end-of-a-month-quarter-or-week` },
  { name: 'Date.AddDays', category: 'Date and time', syntax: 'Date.AddDays(DateTime, NumberOfDays)', description: 'Shifts a date by a number of days.', href: `${P}/date-functions#adding-and-subtracting-time` },
  { name: 'Date.AddMonths', category: 'Date and time', syntax: 'Date.AddMonths(DateTime, NumberOfMonths)', description: 'Shifts a date by months, and what happens to January 31.', href: `${P}/date-functions#the-month-end-edge-case` },
  { name: 'Date.AddYears', category: 'Date and time', syntax: 'Date.AddYears(DateTime, NumberOfYears)', description: 'Shifts a date by years.', href: `${P}/date-functions#adding-and-subtracting-time` },
  { name: 'Duration.Days', category: 'Date and time', syntax: 'Duration.Days(Duration)', description: 'The days part of a duration, such as the gap between two dates.', href: `${P}/date-functions#subtracting-two-dates-produces-a-duration-not-a-number` },
  { name: 'Duration.TotalHours', category: 'Date and time', syntax: 'Duration.TotalHours(Duration)', description: 'A whole duration in hours, not just the hours part.', href: `${P}/date-functions#subtracting-two-dates-produces-a-duration-not-a-number` },
  { name: 'DateTime.LocalNow', category: 'Date and time', syntax: 'DateTime.LocalNow()', description: 'The current time on the machine running the refresh, which in the service is not yours.', href: `${P}/datetime-localnow` },
  { name: 'DateTimeZone.UtcNow', category: 'Date and time', syntax: 'DateTimeZone.UtcNow()', description: 'The current time in UTC: the same in Desktop and the service.', href: `${P}/datetime-localnow#the-fix-datetimezoneutcnow-or-a-fixed-reference` },

  // Number
  { name: 'Number.Round', category: 'Number', syntax: 'Number.Round(Number, [Digits], [RoundingMode])', description: 'Rounds halves to even by default: 2.5 becomes 2, unlike DAX.', href: `${P}/number-functions` },
  { name: 'Number.RoundUp', category: 'Number', syntax: 'Number.RoundUp(Number, [Digits])', description: 'Rounds towards positive infinity, so -2.5 becomes -2.', href: `${P}/number-functions#roundup-means-toward-positive-infinity` },
  { name: 'Number.RoundDown', category: 'Number', syntax: 'Number.RoundDown(Number, [Digits])', description: 'Rounds towards negative infinity.', href: `${P}/number-functions#roundup-means-toward-positive-infinity` },
  { name: 'Number.ToText', category: 'Number', syntax: 'Number.ToText(Number, [Format], [Culture])', description: 'A number as formatted text. "P" multiplies by 100.', href: `${P}/number-totext` },

  // Type and value
  { name: 'Value.Type', category: 'Type and value', syntax: 'Value.Type(Value)', description: 'The type of a value, for debugging type errors.', href: `${P}/value-type-null` },
  { name: 'Record.Field', category: 'Type and value', syntax: 'Record.Field(Record, Field)', description: 'A field by a name held in text, such as a column picked by a parameter. Errors if missing.', href: `${P}/record-field` },
  { name: 'Record.FieldOrDefault', category: 'Type and value', syntax: 'Record.FieldOrDefault(Record, Field, [Default])', description: 'The same lookup, returning null or a default when the field is missing.', href: `${P}/record-field#recordfield-vs-recordfieldordefault` },
  { name: 'Record.FieldNames', category: 'Type and value', syntax: 'Record.FieldNames(Record)', description: 'The field names as a list: every column of the current row.', href: `${P}/record-field#every-column-that-matches-a-pattern` },
  { name: 'Record.FieldValues', category: 'Type and value', syntax: 'Record.FieldValues(Record)', description: 'The values of every field, as a list.', href: `${P}/record-field#every-column-that-matches-a-pattern` },
  { name: 'Record.HasFields', category: 'Type and value', syntax: 'Record.HasFields(Record, Fields)', description: 'True if the record has the field, or all of a list of fields.', href: `${P}/record-field#recordfield-vs-recordfieldordefault` },
  { name: 'Value.Is', category: 'Type and value', syntax: 'Value.Is(Value, Type)', description: 'Whether a value is of a type, such as a number.', href: `${P}/value-type-null#valueis-for-checking-a-type` },
  { name: 'Replacer.ReplaceValue', category: 'Type and value', syntax: 'Replacer.ReplaceValue', description: 'Replaces whole cells only. Compared with Replacer.ReplaceText.', href: `${P}/table-replacevalue#replacerreplacevalue-vs-replacerreplacetext` },
  { name: 'Replacer.ReplaceText', category: 'Type and value', syntax: 'Replacer.ReplaceText', description: 'Replaces matching text inside cells.', href: `${P}/table-replacevalue#replacerreplacevalue-vs-replacerreplacetext` },
  { name: 'MissingField.Ignore', category: 'Type and value', syntax: 'MissingField.Ignore', description: 'Skips a missing column instead of failing the step.', href: `${P}/table-selectcolumns#missingfieldignore-and-missingfieldusenull` },

  // Errors
  { name: 'try ... otherwise', category: 'Errors', syntax: 'try Expression otherwise Fallback', description: 'Catches an error and returns a fallback value instead.', href: `${P}/error-handling` },
  { name: 'error', category: 'Errors', syntax: 'error Message', description: 'Raises your own error, with a message.', href: `${P}/error-handling#raising-your-own-error-with-error` },

  // Sources
  { name: 'Csv.Document', category: 'Sources', syntax: 'Csv.Document(Source, [Columns], [Delimiter], ...)', description: 'Reads a CSV file. Every value comes back as text.', href: `${P}/csv-document` },
  { name: 'Folder.Files', category: 'Sources', syntax: 'Folder.Files(Path)', description: 'One row per file in a folder and its subfolders: the start of Combine Files.', href: `${P}/combine-files-from-folder` },
  { name: 'SharePoint.Files', category: 'Sources', syntax: 'SharePoint.Files(Url, [Options])', description: 'Every file on a SharePoint site as a flat table. Takes the site URL, not a folder.', href: `${P}/combine-files-from-folder#sharepointfiles-the-same-thing-for-a-sharepoint-site` },
  { name: 'Excel.Workbook', category: 'Sources', syntax: 'Excel.Workbook(Workbook, [UseHeaders], [DelayTypes])', description: 'Lists the sheets and tables in a workbook, and the renamed-sheet problem.', href: `${P}/excel-workbook` },
  { name: 'Sql.Database', category: 'Sources', syntax: 'Sql.Database(Server, Database, [Options])', description: 'Connects to SQL Server, and why a native query stops folding.', href: `${P}/sql-database` },
  { name: 'Json.Document', category: 'Sources', syntax: 'Json.Document(JsonText, [Encoding])', description: 'Parses JSON into records and lists, then into a table.', href: `${P}/json-document` },
  { name: 'Web.Contents', category: 'Sources', syntax: 'Web.Contents(Url, [Options])', description: 'Calls a URL or API, and the RelativePath option the service needs.', href: `${P}/web-contents` },

  // Functions and each
  { name: 'each', category: 'Functions and each', syntax: 'each Expression', description: 'Shorthand for a one-argument function: each [Amount] > 0.', href: `${P}/custom-functions#from-each-to-a-named-function` },
  { name: '(x) => ...', category: 'Functions and each', syntax: '(Parameter as type) as type => Expression', description: 'Writing your own function, with typed and optional parameters.', href: `${P}/custom-functions` },
];
