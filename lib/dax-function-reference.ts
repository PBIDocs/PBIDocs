// The DAX function reference at /dax-functions. Only functions with a PBIDocs explanation are
// listed, each linking to its page or to the section that covers it. Adding a DAX page? Add its
// functions here; `npm run check:function-reference` fails if a function page isn't listed.

export type DaxCategory =
  | 'Aggregation'
  | 'Date and time'
  | 'Time intelligence'
  | 'Filter'
  | 'Table manipulation'
  | 'Relationships'
  | 'Logical'
  | 'Information'
  | 'Text'
  | 'Math'
  | 'Visual calculations'
  | 'Other';

export const DAX_CATEGORIES: DaxCategory[] = [
  'Aggregation',
  'Date and time',
  'Time intelligence',
  'Filter',
  'Table manipulation',
  'Relationships',
  'Logical',
  'Information',
  'Text',
  'Math',
  'Visual calculations',
  'Other',
];

/** One card in a function reference hub (DAX here, M in lib/m-function-reference.ts). */
export interface ReferenceFunction<C extends string = string> {
  name: string;
  category: C;
  syntax: string;
  description: string;
  href: string;
}

export type DaxFunction = ReferenceFunction<DaxCategory>;

const D = '/docs/dax';

export const DAX_FUNCTIONS: DaxFunction[] = [
  // Aggregation
  { name: 'COUNTROWS', category: 'Aggregation', syntax: 'COUNTROWS(Table)', description: 'Counts the rows in a table, whatever the columns contain.', href: `${D}/countrows` },
  { name: 'COUNT', category: 'Aggregation', syntax: 'COUNT(Column)', description: 'Counts non-blank values in a column, and why COUNTROWS is usually the better choice.', href: `${D}/countrows#countrows-vs-count-vs-counta` },
  { name: 'COUNTA', category: 'Aggregation', syntax: 'COUNTA(Column)', description: 'Counts non-blank values of any type, compared with COUNT and COUNTROWS.', href: `${D}/countrows#countrows-vs-count-vs-counta` },
  { name: 'SUM', category: 'Aggregation', syntax: 'SUM(Column)', description: 'Adds the values of a column in the current filter.', href: `${D}/sum-average-min-max#sum` },
  { name: 'MIN', category: 'Aggregation', syntax: 'MIN(Column) or MIN(Value1, Value2)', description: 'The smallest value in a column, or the smaller of two values.', href: `${D}/sum-average-min-max#min-and-max` },
  { name: 'COUNTBLANK', category: 'Aggregation', syntax: 'COUNTBLANK(Column)', description: 'Counts blank rows. Returns blank, never 0, when there are none.', href: `${D}/sum-average-min-max#countblank-counting-the-gaps` },
  { name: 'DISTINCTCOUNT', category: 'Aggregation', syntax: 'DISTINCTCOUNT(Column)', description: 'Counts the distinct values in a column, counting blank as one of them.', href: `${D}/distinctcount` },
  { name: 'DISTINCTCOUNTNOBLANK', category: 'Aggregation', syntax: 'DISTINCTCOUNTNOBLANK(Column)', description: 'Counts distinct values, leaving blank out.', href: `${D}/distinctcount#how-distinctcount-handles-blanks` },
  { name: 'SUMX', category: 'Aggregation', syntax: 'SUMX(Table, Expression)', description: 'Evaluates an expression for each row, then adds up the results.', href: `${D}/sumx` },
  { name: 'COUNTX', category: 'Aggregation', syntax: 'COUNTX(Table, Expression)', description: 'Counts the rows where an expression gives a non-blank value.', href: `${D}/iterator#countx` },
  { name: 'MAXX', category: 'Aggregation', syntax: 'MAXX(Table, Expression)', description: 'The highest result of an expression across a table, such as the best month.', href: `${D}/maxx-minx-averagex` },
  { name: 'MINX', category: 'Aggregation', syntax: 'MINX(Table, Expression)', description: 'The lowest result of an expression across a table, skipping blanks.', href: `${D}/maxx-minx-averagex` },
  { name: 'AVERAGEX', category: 'Aggregation', syntax: 'AVERAGEX(Table, Expression)', description: 'The average of an expression per row, such as average sales per customer.', href: `${D}/maxx-minx-averagex#average-per-customer-averagex` },
  { name: 'MEDIAN', category: 'Aggregation', syntax: 'MEDIAN(Column)', description: 'The middle value of a column, unaffected by a few huge values.', href: `${D}/median-percentile#median-the-typical-value` },
  { name: 'MEDIANX', category: 'Aggregation', syntax: 'MEDIANX(Table, Expression)', description: 'The median of an expression per row, such as the median customer. Does not ignore blanks.', href: `${D}/median-percentile#median-of-a-measure-medianx` },
  { name: 'PERCENTILE.INC', category: 'Aggregation', syntax: 'PERCENTILE.INC(Column, K)', description: 'The Kth percentile of a column, K from 0 to 1 inclusive.', href: `${D}/median-percentile#percentileinc-and-percentileexc` },
  { name: 'PERCENTILE.EXC', category: 'Aggregation', syntax: 'PERCENTILE.EXC(Column, K)', description: 'The Kth percentile, K strictly between 0 and 1.', href: `${D}/median-percentile#percentileinc-and-percentileexc` },
  { name: 'PERCENTILEX.INC', category: 'Aggregation', syntax: 'PERCENTILEX.INC(Table, Expression, K)', description: 'The Kth percentile of an expression per row.', href: `${D}/median-percentile#percentile-of-a-measure-percentilexinc` },
  { name: 'STDEV.S', category: 'Aggregation', syntax: 'STDEV.S(Column)', description: 'The standard deviation of a column treated as a sample (divides by n − 1).', href: `${D}/stdev#sample-vs-population` },
  { name: 'STDEV.P', category: 'Aggregation', syntax: 'STDEV.P(Column)', description: 'The standard deviation of a column treated as the whole population (divides by n).', href: `${D}/stdev#sample-vs-population` },
  { name: 'STDEVX.S', category: 'Aggregation', syntax: 'STDEVX.S(Table, Expression)', description: 'The standard deviation of an expression per row, such as monthly sales.', href: `${D}/stdev#standard-deviation-of-a-measure-stdevxs` },
  { name: 'MAX', category: 'Aggregation', syntax: 'MAX(Column)', description: 'The largest value in a column, or the larger of two values.', href: `${D}/sum-average-min-max#min-and-max` },
  { name: 'AVERAGE', category: 'Aggregation', syntax: 'AVERAGE(Column)', description: 'The average of a column: blanks skipped, zeros counted. The average row, not the average customer.', href: `${D}/sum-average-min-max#average-blanks-skipped-zeros-counted` },

  // Date and time
  { name: 'CALENDAR', category: 'Date and time', syntax: 'CALENDAR(StartDate, EndDate)', description: 'A table of every date between two dates, for building a date table.', href: `${D}/calendar-calendarauto` },
  { name: 'CALENDARAUTO', category: 'Date and time', syntax: 'CALENDARAUTO([FiscalYearEndMonth])', description: 'A date table spanning every date column in the whole model.', href: `${D}/calendar-calendarauto` },
  { name: 'DATEDIFF', category: 'Date and time', syntax: 'DATEDIFF(Date1, Date2, Interval)', description: 'The difference between two dates, counting boundaries crossed.', href: `${D}/datediff` },
  { name: 'EOMONTH', category: 'Date and time', syntax: 'EOMONTH(StartDate, Months)', description: 'The last day of a month, months before or after a date.', href: `${D}/eomonth` },
  { name: 'TODAY', category: 'Date and time', syntax: 'TODAY()', description: "Today's date: frozen at refresh in a column, live in a measure.", href: `${D}/today-now` },
  { name: 'NOW', category: 'Date and time', syntax: 'NOW()', description: 'The current date and time, and when it is evaluated.', href: `${D}/today-now` },

  { name: 'YEAR', category: 'Date and time', syntax: 'YEAR(Date)', description: 'The year of a date, as a number.', href: `${D}/date-parts` },
  { name: 'QUARTER', category: 'Date and time', syntax: 'QUARTER(Date)', description: 'The quarter of a date, 1 to 4.', href: `${D}/date-parts` },
  { name: 'MONTH', category: 'Date and time', syntax: 'MONTH(Date)', description: 'The month of a date, 1 to 12, for sort columns.', href: `${D}/date-parts` },
  { name: 'DAY', category: 'Date and time', syntax: 'DAY(Date)', description: 'The day of the month, 1 to 31.', href: `${D}/date-parts` },
  { name: 'WEEKDAY', category: 'Date and time', syntax: 'WEEKDAY(Date, [ReturnType])', description: 'The day of the week as a number, counting from Sunday or Monday.', href: `${D}/date-parts#weekday-which-day-is-1` },
  { name: 'WEEKNUM', category: 'Date and time', syntax: 'WEEKNUM(Date, [ReturnType])', description: 'The week number: US by default, ISO with return type 21.', href: `${D}/date-parts` },
  { name: 'NETWORKDAYS', category: 'Date and time', syntax: 'NETWORKDAYS(StartDate, EndDate, [Weekend], [Holidays])', description: 'Working days between two dates, both included, skipping weekends and holidays.', href: `${D}/networkdays` },

  // Time intelligence
  { name: 'DATEADD', category: 'Time intelligence', syntax: 'DATEADD(Dates, NumberOfIntervals, Interval)', description: 'Shifts the selected dates by days, months, quarters, or years.', href: `${D}/dateadd-parallelperiod` },
  { name: 'PARALLELPERIOD', category: 'Time intelligence', syntax: 'PARALLELPERIOD(Dates, NumberOfIntervals, Interval)', description: 'Shifts dates and widens them to the whole period.', href: `${D}/dateadd-parallelperiod` },
  { name: 'SAMEPERIODLASTYEAR', category: 'Time intelligence', syntax: 'SAMEPERIODLASTYEAR(Dates)', description: 'The same dates one year earlier, for prior-year comparisons.', href: `${D}/sameperiodlastyear` },
  { name: 'TOTALYTD', category: 'Time intelligence', syntax: 'TOTALYTD(Expression, Dates, [Filter], [YearEndDate])', description: 'An expression evaluated year to date, including fiscal years.', href: `${D}/totalytd-datesytd` },
  { name: 'TOTALMTD', category: 'Time intelligence', syntax: 'TOTALMTD(Expression, Dates, [Filter])', description: 'An expression evaluated month to date.', href: `${D}/time-intelligence#month-to-date-mtd` },
  { name: 'TOTALQTD', category: 'Time intelligence', syntax: 'TOTALQTD(Expression, Dates, [Filter])', description: 'An expression evaluated quarter to date.', href: `${D}/time-intelligence#quarter-to-date-qtd` },
  { name: 'DATESYTD', category: 'Time intelligence', syntax: 'DATESYTD(Dates, [YearEndDate])', description: 'The dates from the start of the year, as a table for CALCULATE.', href: `${D}/totalytd-datesytd` },
  { name: 'DATESINPERIOD', category: 'Time intelligence', syntax: 'DATESINPERIOD(Dates, StartDate, NumberOfIntervals, Interval)', description: 'A window of dates, such as the last 12 months, for rolling totals.', href: `${D}/datesinperiod` },
  { name: 'DATESBETWEEN', category: 'Time intelligence', syntax: 'DATESBETWEEN(Dates, StartDate, EndDate)', description: 'The dates between two dates, for fixed ranges such as the first half.', href: `${D}/datesbetween` },
  { name: 'PREVIOUSMONTH', category: 'Time intelligence', syntax: 'PREVIOUSMONTH(Dates)', description: 'All dates of the month before the first date in the filter.', href: `${D}/previousmonth#last-months-sales` },
  { name: 'PREVIOUSYEAR', category: 'Time intelligence', syntax: 'PREVIOUSYEAR(Dates, [YearEndDate])', description: 'All dates of the previous year, optionally a fiscal year.', href: `${D}/previousmonth#previousyear-and-fiscal-years` },
  { name: 'PREVIOUSDAY', category: 'Time intelligence', syntax: 'PREVIOUSDAY(Dates)', description: 'The day before the first date in the filter.', href: `${D}/previousmonth` },
  { name: 'PREVIOUSQUARTER', category: 'Time intelligence', syntax: 'PREVIOUSQUARTER(Dates)', description: 'All dates of the quarter before the first date in the filter.', href: `${D}/previousmonth` },
  { name: 'NEXTMONTH', category: 'Time intelligence', syntax: 'NEXTMONTH(Dates)', description: 'All dates of the month after the last date in the filter.', href: `${D}/previousmonth#nextmonth-looking-forward` },
  { name: 'LASTDATE', category: 'Time intelligence', syntax: 'LASTDATE(Dates)', description: 'The last date in the context, and why it misses closing balances.', href: '/docs/dax-patterns/semi-additive#closing-balance-the-obvious-version' },
  { name: 'LASTNONBLANK', category: 'Time intelligence', syntax: 'LASTNONBLANK(Column, Expression)', description: 'The last date with data, for closing balances.', href: '/docs/dax-patterns/semi-additive#closing-balance-the-last-date-with-data' },
  { name: 'DATESMTD', category: 'Time intelligence', syntax: 'DATESMTD(Dates)', description: 'The dates from the start of the month to the last date in context, for CALCULATE.', href: `${D}/totalytd-datesytd#month-and-quarter-to-date-datesmtd--datesqtd` },
  { name: 'DATESQTD', category: 'Time intelligence', syntax: 'DATESQTD(Dates)', description: 'The dates from the start of the quarter to the last date in context.', href: `${D}/totalytd-datesytd#month-and-quarter-to-date-datesmtd--datesqtd` },
  { name: 'FIRSTDATE', category: 'Time intelligence', syntax: 'FIRSTDATE(Dates)', description: "The first date in context, as a one-row table: a customer's first order, or a period's first day.", href: `${D}/firstdate-startofmonth` },
  { name: 'STARTOFMONTH', category: 'Time intelligence', syntax: 'STARTOFMONTH(Dates)', description: 'The first date of the month in context, as a table.', href: `${D}/firstdate-startofmonth#startofmonth-startofquarter--startofyear` },
  { name: 'STARTOFQUARTER', category: 'Time intelligence', syntax: 'STARTOFQUARTER(Dates)', description: 'The first date of the quarter in context.', href: `${D}/firstdate-startofmonth#startofmonth-startofquarter--startofyear` },
  { name: 'STARTOFYEAR', category: 'Time intelligence', syntax: 'STARTOFYEAR(Dates, [YearEndDate])', description: 'The first date of the year in context, with an optional fiscal year end.', href: `${D}/firstdate-startofmonth#fiscal-years` },
  { name: 'ENDOFMONTH', category: 'Time intelligence', syntax: 'ENDOFMONTH(Dates)', description: 'The last date of the month in the context, as a table.', href: `${D}/eomonth#eomonth-vs-endofmonth` },

  // Filter
  { name: 'CALCULATE', category: 'Filter', syntax: 'CALCULATE(Expression, [Filter1], ...)', description: 'Evaluates an expression with filters added, replaced, or removed.', href: `${D}/calculate` },
  { name: 'CALCULATETABLE', category: 'Filter', syntax: 'CALCULATETABLE(Table, [Filter1], ...)', description: 'CALCULATE for tables: a table evaluated under modified filters.', href: `${D}/calculatetable` },
  { name: 'FILTER', category: 'Filter', syntax: 'FILTER(Table, Condition)', description: 'The rows of a table that meet a condition.', href: `${D}/filter` },
  { name: 'ALL', category: 'Filter', syntax: 'ALL(TableOrColumn, [Column], ...)', description: 'Removes filters, for percent of total and grand totals.', href: `${D}/filter-functions#the-all-function` },
  { name: 'ALLEXCEPT', category: 'Filter', syntax: 'ALLEXCEPT(Table, Column, ...)', description: 'Removes every filter on a table except the columns named.', href: `${D}/filter-functions#allexcept` },
  { name: 'ALLSELECTED', category: 'Filter', syntax: 'ALLSELECTED([TableOrColumn], ...)', description: "Removes the visual's own filters but keeps slicers and page filters.", href: `${D}/filter-functions#allselected` },
  { name: 'REMOVEFILTERS', category: 'Filter', syntax: 'REMOVEFILTERS([TableOrColumn], ...)', description: 'Clears filters inside CALCULATE, the clearer name for ALL there.', href: `${D}/filter-functions#removefilters` },
  { name: 'KEEPFILTERS', category: 'Filter', syntax: 'KEEPFILTERS(Expression)', description: 'Adds a filter alongside existing ones instead of replacing them.', href: `${D}/keepfilters` },
  { name: 'LOOKUPVALUE', category: 'Filter', syntax: 'LOOKUPVALUE(Result, SearchColumn, SearchValue, ...)', description: 'A value from another table by matching columns, no relationship needed.', href: `${D}/lookupvalue` },
  { name: 'SELECTEDVALUE', category: 'Filter', syntax: 'SELECTEDVALUE(Column, [AlternateResult])', description: 'The one selected value, or a fallback when there are several.', href: `${D}/selectedvalue` },
  { name: 'WINDOW', category: 'Filter', syntax: 'WINDOW(From, [FromType], To, [ToType], [Relation], [OrderBy], ...)', description: 'A range of rows around the current one: moving averages and running totals.', href: `${D}/window-offset#moving-average-with-window` },
  { name: 'RANK', category: 'Filter', syntax: 'RANK([Ties], [Relation], [OrderBy], ...)', description: 'The rank of the current row in a sorted set, with DENSE or SKIP ties.', href: `${D}/rank-rownumber-index#rank-dense-vs-skip` },
  { name: 'ROWNUMBER', category: 'Filter', syntax: 'ROWNUMBER([Relation], [OrderBy], ...)', description: 'A unique number for each row in a sorted set.', href: `${D}/rank-rownumber-index#rownumber-a-unique-number-for-every-row` },
  { name: 'INDEX', category: 'Filter', syntax: 'INDEX(Position, [Relation], [OrderBy], ...)', description: 'The row at a position, such as the top or bottom product.', href: `${D}/rank-rownumber-index#index-the-row-at-a-position` },
  { name: 'OFFSET', category: 'Filter', syntax: 'OFFSET(Delta, [Relation], [OrderBy], ...)', description: 'The row before or after the current one, such as the previous month.', href: `${D}/window-offset#previous-month-with-offset` },

  // Table manipulation
  { name: 'ADDCOLUMNS', category: 'Table manipulation', syntax: 'ADDCOLUMNS(Table, Name, Expression, ...)', description: 'Adds calculated columns to a table, keeping the original ones.', href: `${D}/addcolumns-selectcolumns` },
  { name: 'SELECTCOLUMNS', category: 'Table manipulation', syntax: 'SELECTCOLUMNS(Table, Name, Expression, ...)', description: 'A table with only the columns listed, optionally renamed.', href: `${D}/addcolumns-selectcolumns#selectcolumns-only-whats-listed` },
  { name: 'SUMMARIZE', category: 'Table manipulation', syntax: 'SUMMARIZE(Table, GroupByColumn, ...)', description: 'Groups a table by columns, for virtual tables inside measures.', href: `${D}/summarize` },
  { name: 'SUMMARIZECOLUMNS', category: 'Table manipulation', syntax: 'SUMMARIZECOLUMNS(GroupByColumn, ..., Name, Expression, ...)', description: "Groups by columns from any tables: every visual's query.", href: `${D}/summarizecolumns` },
  { name: 'IGNORE', category: 'Table manipulation', syntax: 'IGNORE(Expression)', description: "Keeps an expression from counting toward SUMMARIZECOLUMNS' blank-row test.", href: `${D}/summarizecolumns#it-drops-rows-where-everything-is-blank` },
  { name: 'VALUES', category: 'Table manipulation', syntax: 'VALUES(TableOrColumn)', description: 'The distinct values in the context, plus a blank row for unmatched facts.', href: `${D}/values-distinct` },
  { name: 'DISTINCT', category: 'Table manipulation', syntax: 'DISTINCT(Column)', description: "Distinct values, without VALUES' referential-integrity blank row.", href: `${D}/values-distinct#the-referential-integrity-blank-row` },
  { name: 'TOPN', category: 'Table manipulation', syntax: 'TOPN(N, Table, OrderBy, [Order], ...)', description: 'The top or bottom N rows by an expression, ties included.', href: `${D}/topn` },
  { name: 'UNION', category: 'Table manipulation', syntax: 'UNION(Table1, Table2, ...)', description: 'Stacks tables, matching columns by position and keeping duplicates.', href: `${D}/union` },
  { name: 'EXCEPT', category: 'Table manipulation', syntax: 'EXCEPT(Table1, Table2)', description: 'Rows in the first table that are not in the second.', href: `${D}/union#except-and-intersect-share-the-same-rule` },
  { name: 'INTERSECT', category: 'Table manipulation', syntax: 'INTERSECT(Table1, Table2)', description: 'Rows that appear in both tables.', href: `${D}/union#except-and-intersect-share-the-same-rule` },
  { name: 'CROSSJOIN', category: 'Table manipulation', syntax: 'CROSSJOIN(Table1, Table2, [Table3], ...)', description: 'Every combination of the rows of two or more tables.', href: `${D}/crossjoin-generate#crossjoin-every-combination` },
  { name: 'GENERATE', category: 'Table manipulation', syntax: 'GENERATE(Table1, Table2)', description: 'Runs a table expression for each row and stacks the results: top N per group.', href: `${D}/crossjoin-generate#generate-a-table-for-each-row` },
  { name: 'GENERATEALL', category: 'Table manipulation', syntax: 'GENERATEALL(Table1, Table2)', description: 'Like GENERATE, but keeps rows whose inner table is empty.', href: `${D}/crossjoin-generate#generate-vs-generateall` },
  { name: 'GROUPBY', category: 'Table manipulation', syntax: 'GROUPBY(Table, [GroupByColumn], ..., [Name, Expression], ...)', description: 'Regroups a calculated table, such as a table variable.', href: `${D}/groupby` },
  { name: 'CURRENTGROUP', category: 'Table manipulation', syntax: 'CURRENTGROUP()', description: 'The rows of the current group, inside an X function in GROUPBY.', href: `${D}/groupby#grouping-a-table-variable` },
  { name: 'DATATABLE', category: 'Table manipulation', syntax: 'DATATABLE(Name1, Type1, ..., {{Values}, ...})', description: 'A small table of typed constants: targets, slicer options, test data.', href: `${D}/datatable` },
  { name: 'GENERATESERIES', category: 'Table manipulation', syntax: 'GENERATESERIES(StartValue, EndValue, [IncrementValue])', description: 'A one-column table of numbers or dates: what-if parameters and axes.', href: `${D}/generateseries` },
  { name: 'TREATAS', category: 'Table manipulation', syntax: 'TREATAS(Table, Column1, ...)', description: 'Applies values as a filter on other columns: a virtual relationship.', href: `${D}/treatas` },

  // Relationships
  { name: 'RELATED', category: 'Relationships', syntax: 'RELATED(Column)', description: "A value from the one side of a relationship, for the current row.", href: `${D}/related` },
  { name: 'RELATEDTABLE', category: 'Relationships', syntax: 'RELATEDTABLE(Table)', description: 'The related rows from the many side, as a table.', href: `${D}/related#relatedtable-pulling-multiple-rows` },
  { name: 'USERELATIONSHIP', category: 'Relationships', syntax: 'USERELATIONSHIP(Column1, Column2)', description: 'Turns on an inactive relationship for one calculation.', href: `${D}/userelationship` },
  { name: 'CROSSFILTER', category: 'Relationships', syntax: 'CROSSFILTER(Column1, Column2, Direction)', description: "Changes a relationship's filter direction, or turns it off, for one calculation.", href: `${D}/crossfilter` },

  // Logical
  { name: 'IF', category: 'Logical', syntax: 'IF(Condition, ValueIfTrue, [ValueIfFalse])', description: 'One of two results depending on a condition.', href: `${D}/if` },
  { name: 'AND', category: 'Logical', syntax: 'AND(Logical1, Logical2)', description: 'TRUE when both conditions are TRUE. Exactly two arguments; chain more with &&.', href: `${D}/and-or-not-in#-and-and` },
  { name: 'OR', category: 'Logical', syntax: 'OR(Logical1, Logical2)', description: 'TRUE when either condition is TRUE. Exactly two arguments; chain more with ||.', href: `${D}/and-or-not-in#-and-or` },
  { name: 'NOT', category: 'Logical', syntax: 'NOT(Logical)', description: 'Turns TRUE into FALSE and FALSE into TRUE; wrap IN for "not in".', href: `${D}/and-or-not-in#not-in` },
  { name: 'IN', category: 'Logical', syntax: 'Value IN { Value1, Value2, ... }', description: 'TRUE when the value matches any item in the list.', href: `${D}/and-or-not-in#in-any-value-in-a-list` },
  { name: 'SWITCH', category: 'Logical', syntax: 'SWITCH(Expression, Value, Result, ..., [Else])', description: 'Matches a value against a list; SWITCH(TRUE(), ...) for ranges.', href: `${D}/switch` },
  { name: 'IFERROR', category: 'Logical', syntax: 'IFERROR(Value, ValueIfError)', description: 'A fallback when an expression errors, not when it is blank.', href: `${D}/iferror` },
  { name: 'COALESCE', category: 'Logical', syntax: 'COALESCE(Expression1, Expression2, ...)', description: 'The first argument that is not blank: zero instead of blank, or a fallback.', href: `${D}/coalesce` },

  // Information
  { name: 'ISBLANK', category: 'Information', syntax: 'ISBLANK(Value)', description: 'TRUE for blank, and why testing = 0 is not the same.', href: `${D}/blank-vs-zero` },
  { name: 'ISEMPTY', category: 'Information', syntax: 'ISEMPTY(Table)', description: 'TRUE when a table has no rows, such as a customer with no sales.', href: `${D}/isempty-contains#isempty-are-there-any-rows` },
  { name: 'CONTAINS', category: 'Information', syntax: 'CONTAINS(Table, Column, Value, ...)', description: 'TRUE when one row has all the given column values.', href: `${D}/isempty-contains#contains-is-there-a-matching-row` },
  { name: 'USERPRINCIPALNAME', category: 'Information', syntax: 'USERPRINCIPALNAME()', description: 'The signed-in user, such as alice@contoso.com: dynamic row-level security.', href: `${D}/userprincipalname` },
  { name: 'USERNAME', category: 'Information', syntax: 'USERNAME()', description: 'The signed-in user; DOMAIN\\user in Desktop, the UPN in the Service.', href: `${D}/userprincipalname#desktop-vs-the-service` },
  { name: 'USEROBJECTID', category: 'Information', syntax: 'USEROBJECTID()', description: 'The Microsoft Entra object ID of the signed-in user.', href: `${D}/userprincipalname#desktop-vs-the-service` },
  { name: 'ISINSCOPE', category: 'Information', syntax: 'ISINSCOPE(Column)', description: 'TRUE when a column is the level a visual is showing: total vs. detail rows.', href: `${D}/isinscope-hasonevalue` },
  { name: 'HASONEVALUE', category: 'Information', syntax: 'HASONEVALUE(Column)', description: 'TRUE when exactly one value is in the filter context.', href: `${D}/isinscope-hasonevalue#why-hasonevalue-gets-it-wrong` },
  { name: 'HASONEFILTER', category: 'Information', syntax: 'HASONEFILTER(Column)', description: 'TRUE when the column itself is filtered to one value, not just narrowed to one.', href: `${D}/isinscope-hasonevalue#hasonefilter-one-value-picked-not-one-value-left` },
  { name: 'ISERROR', category: 'Information', syntax: 'ISERROR(Value)', description: 'TRUE if a value is an error, to find bad rows instead of hiding them.', href: `${D}/iferror#iserror-isnumber--the-other-is-functions` },
  { name: 'ISNUMBER', category: 'Information', syntax: 'ISNUMBER(Value)', description: 'TRUE for a number. Text that looks like a number, such as "42", is FALSE.', href: `${D}/iferror#iserror-isnumber--the-other-is-functions` },
  { name: 'ISTEXT', category: 'Information', syntax: 'ISTEXT(Value)', description: 'TRUE for a text value.', href: `${D}/iferror#iserror-isnumber--the-other-is-functions` },
  { name: 'ISFILTERED', category: 'Information', syntax: 'ISFILTERED(Column)', description: 'TRUE when the column itself is being filtered.', href: `${D}/isinscope-hasonevalue#isfiltered-is-anything-filtering-the-column` },
  { name: 'ISCROSSFILTERED', category: 'Information', syntax: 'ISCROSSFILTERED(Column)', description: 'TRUE when a column is filtered directly or through other columns.', href: `${D}/isinscope-hasonevalue#isfiltered-is-anything-filtering-the-column` },
  { name: 'CONTAINSSTRING', category: 'Information', syntax: 'CONTAINSSTRING(WithinText, FindText)', description: 'TRUE if text contains other text, ignoring case.', href: `${D}/containsstring-search-find` },
  { name: 'CONTAINSSTRINGEXACT', category: 'Information', syntax: 'CONTAINSSTRINGEXACT(WithinText, FindText)', description: 'TRUE if text contains other text, matching case.', href: `${D}/containsstring-search-find` },
  { name: 'SELECTEDMEASURE', category: 'Information', syntax: 'SELECTEDMEASURE()', description: 'The measure a calculation group item is applied to.', href: '/docs/modeling/calculation-groups#selectedmeasure-the-placeholder' },
  { name: 'ISSELECTEDMEASURE', category: 'Information', syntax: 'ISSELECTEDMEASURE(Measure, ...)', description: 'Lets measures opt out of a calculation group item.', href: '/docs/modeling/calculation-groups#leaving-some-measures-alone' },

  // Text
  { name: 'FORMAT', category: 'Text', syntax: 'FORMAT(Value, FormatString, [LocaleName])', description: 'A number or date as text, such as "Jan 2026", for labels and titles.', href: `${D}/format` },
  { name: 'CONCATENATEX', category: 'Text', syntax: 'CONCATENATEX(Table, Expression, [Delimiter], [OrderBy], [Order])', description: 'Joins the values of a table into one string, for titles that list selections.', href: `${D}/concatenatex` },
  { name: 'CONCATENATE', category: 'Text', syntax: 'CONCATENATE(Text1, Text2)', description: 'Joins exactly two values. The & operator does the same with any number.', href: `${D}/concatenatex#concatenatex-vs-concatenate-and-` },
  { name: 'SEARCH', category: 'Text', syntax: 'SEARCH(FindText, WithinText, [StartPosition], [NotFoundValue])', description: 'Where text starts, ignoring case, with wildcards.', href: `${D}/containsstring-search-find#where-in-the-text-search-and-find` },
  { name: 'FIND', category: 'Text', syntax: 'FIND(FindText, WithinText, [StartPosition], [NotFoundValue])', description: 'Where text starts, matching case, without wildcards.', href: `${D}/containsstring-search-find#where-in-the-text-search-and-find` },
  { name: 'LEFT', category: 'Text', syntax: 'LEFT(Text, [NumberOfCharacters])', description: 'The first characters of a text value.', href: `${D}/mid-left-right` },
  { name: 'RIGHT', category: 'Text', syntax: 'RIGHT(Text, [NumberOfCharacters])', description: 'The last characters of a text value.', href: `${D}/mid-left-right` },
  { name: 'MID', category: 'Text', syntax: 'MID(Text, StartPosition, NumberOfCharacters)', description: 'Characters from the middle of a text value, counting from 1.', href: `${D}/mid-left-right` },
  { name: 'TRIM', category: 'Text', syntax: 'TRIM(Text)', description: 'Removes leading and trailing spaces, and collapses double spaces inside.', href: `${D}/trim-upper-lower#trim-also-collapses-internal-spaces` },
  { name: 'LEN', category: 'Text', syntax: 'LEN(Text)', description: 'The number of characters in text, spaces included.', href: `${D}/len-value#len-counting-characters` },
  { name: 'VALUE', category: 'Text', syntax: 'VALUE(Text)', description: 'Turns text that looks like a number into a number.', href: `${D}/len-value#value-text-to-number` },
  { name: 'DATEVALUE', category: 'Date and time', syntax: 'DATEVALUE(DateText)', description: 'Text to a date, read with the model locale: 1/8 can be January 8 or August 1.', href: `${D}/len-value#datevalue-text-to-date` },
  { name: 'UPPER', category: 'Text', syntax: 'UPPER(Text)', description: 'Converts text to upper case.', href: `${D}/trim-upper-lower` },
  { name: 'LOWER', category: 'Text', syntax: 'LOWER(Text)', description: 'Converts text to lower case.', href: `${D}/trim-upper-lower` },

  { name: 'SUBSTITUTE', category: 'Text', syntax: 'SUBSTITUTE(Text, OldText, NewText, [InstanceNumber])', description: 'Replaces matching text, case-sensitive, every time or one occurrence.', href: `${D}/substitute-replace` },
  { name: 'REPLACE', category: 'Text', syntax: 'REPLACE(OldText, StartPosition, NumberOfCharacters, NewText)', description: 'Replaces characters by position, such as masking a card number.', href: `${D}/substitute-replace#replace-by-position` },

  // Math
  { name: 'DIVIDE', category: 'Math', syntax: 'DIVIDE(Numerator, Denominator, [AlternateResult])', description: 'Division that returns blank or a fallback instead of a divide-by-zero error.', href: `${D}/divide` },

  { name: 'ROUND', category: 'Math', syntax: 'ROUND(Number, NumDigits)', description: 'Rounds to a number of decimals, halves away from zero.', href: `${D}/round` },
  { name: 'ROUNDUP', category: 'Math', syntax: 'ROUNDUP(Number, NumDigits)', description: 'Always rounds away from zero.', href: `${D}/round#all-six-side-by-side` },
  { name: 'ROUNDDOWN', category: 'Math', syntax: 'ROUNDDOWN(Number, NumDigits)', description: 'Always rounds towards zero.', href: `${D}/round#all-six-side-by-side` },
  { name: 'MROUND', category: 'Math', syntax: 'MROUND(Number, Multiple)', description: 'Rounds to the nearest multiple, such as the nearest 5.', href: `${D}/round#all-six-side-by-side` },
  { name: 'INT', category: 'Math', syntax: 'INT(Number)', description: 'Rounds down to a whole number: -12.5 becomes -13.', href: `${D}/round#all-six-side-by-side` },
  { name: 'TRUNC', category: 'Math', syntax: 'TRUNC(Number, [NumDigits])', description: 'Drops the decimals: -12.5 becomes -12.', href: `${D}/round#all-six-side-by-side` },

  { name: 'RAND', category: 'Math', syntax: 'RAND()', description: 'A random decimal from 0 to 1. Stored at refresh in a column, redrawn on every query in a measure.', href: `${D}/rand-randbetween#rand-a-decimal-from-0-to-1` },
  { name: 'RANDBETWEEN', category: 'Math', syntax: 'RANDBETWEEN(Bottom, Top)', description: 'A random whole number from Bottom to Top, such as a dice roll or test quantity.', href: `${D}/rand-randbetween#randbetween-a-whole-number-in-a-range` },
  { name: 'MOD', category: 'Math', syntax: 'MOD(Number, Divisor)', description: 'The remainder after dividing, with the sign of the divisor. Every Nth row, minutes to hours.', href: `${D}/mod-abs-power-sqrt#mod-the-remainder` },
  { name: 'ABS', category: 'Math', syntax: 'ABS(Number)', description: 'A number without its sign, for forecast error and absolute variance.', href: `${D}/mod-abs-power-sqrt#abs-size-of-the-miss-not-the-direction` },
  { name: 'POWER', category: 'Math', syntax: 'POWER(Number, Power)', description: 'Raises a number to a power, same as ^. Used for compound growth (CAGR).', href: `${D}/mod-abs-power-sqrt#power-growth-rates-and-compounding` },
  { name: 'PRODUCTX', category: 'Math', syntax: 'PRODUCTX(Table, Expression)', description: 'Multiplies an expression down a table: chained growth rates, series reliability.', href: `${D}/mod-abs-power-sqrt#multiplying-down-a-table-productx` },
  { name: 'PRODUCT', category: 'Math', syntax: 'PRODUCT(Column)', description: 'Multiplies the numbers in a column, ignoring blanks.', href: `${D}/mod-abs-power-sqrt#multiplying-down-a-table-productx` },
  { name: 'CONVERT', category: 'Math', syntax: 'CONVERT(Expression, Datatype)', description: 'Converts a value to a given type, such as DOUBLE or INTEGER; errors if it cannot.', href: `${D}/len-value#convert-any-type-to-any-type` },
  { name: 'SQRT', category: 'Math', syntax: 'SQRT(Number)', description: 'The square root; errors on negatives. Root-sum-square tolerance stacks.', href: `${D}/mod-abs-power-sqrt#sqrt-square-roots-and-root-sum-square` },

  // Visual calculations
  { name: 'RUNNINGSUM', category: 'Visual calculations', syntax: 'RUNNINGSUM(Column, [Axis], [Blanks], [Reset])', description: 'A running total down the visual.', href: `${D}/visual-calculations#the-core-functions` },
  { name: 'MOVINGAVERAGE', category: 'Visual calculations', syntax: 'MOVINGAVERAGE(Column, WindowSize, ...)', description: 'The average over a window of rows in the visual.', href: `${D}/visual-calculations#the-core-functions` },
  { name: 'PREVIOUS', category: 'Visual calculations', syntax: 'PREVIOUS(Column, [Steps], [Axis], ...)', description: 'The value in the row before, in the visual.', href: `${D}/visual-calculations#the-core-functions` },
  { name: 'COLLAPSEALL', category: 'Visual calculations', syntax: 'COLLAPSEALL(Expression, Axis)', description: 'The value at the total level, for percent of total.', href: `${D}/visual-calculations#the-core-functions` },

  // Other
  { name: 'BLANK', category: 'Other', syntax: 'BLANK()', description: 'A blank value, and how it differs from zero in comparisons.', href: `${D}/blank-vs-zero` },
  { name: 'EARLIER', category: 'Other', syntax: 'EARLIER(Column, [Number])', description: 'An outer row context from inside a nested one; VAR usually does it better.', href: `${D}/earlier` },
  { name: 'RANKX', category: 'Other', syntax: 'RANKX(Table, Expression, [Value], [Order], [Ties])', description: 'The rank of a value among the results of an expression over a table.', href: `${D}/rankx` },
  { name: 'PATH', category: 'Other', syntax: 'PATH(ID_Column, Parent_Column)', description: 'The chain of IDs from the top of a parent-child tree down to this row, such as 1|3|4.', href: '/docs/dax-patterns/parent-child-hierarchies' },
  { name: 'PATHITEM', category: 'Other', syntax: 'PATHITEM(Path, Position, [Type])', description: 'The ID at one level of a path, counted from the top. Builds one column per level.', href: '/docs/dax-patterns/parent-child-hierarchies#one-column-per-level' },
  { name: 'PATHLENGTH', category: 'Other', syntax: 'PATHLENGTH(Path)', description: 'How many levels deep a row is in a parent-child tree.', href: '/docs/dax-patterns/parent-child-hierarchies#one-column-per-level' },
  { name: 'PATHITEMREVERSE', category: 'Other', syntax: 'PATHITEMREVERSE(Path, Position, [Type])', description: 'The ID counted from the bottom: position 2 is always the direct parent.', href: '/docs/dax-patterns/parent-child-hierarchies#the-parent-whatever-the-depth' },
  { name: 'PATHCONTAINS', category: 'Other', syntax: 'PATHCONTAINS(Path, Item)', description: 'TRUE if an ID is anywhere in the path. Lets managers see their whole team in RLS.', href: '/docs/dax-patterns/parent-child-hierarchies#row-level-security-managers-see-their-whole-team' },
];
