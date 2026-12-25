import type { Exercise } from '@/lib/dax-exercises';
import type { Domain } from '@/lib/pl300';

// DP-600 skills outline, transcribed word for word from Microsoft's study guide
// ("Skills measured as of October 19, 2026"), mapped to PBIDocs pages.
// A skill with no links is shown as not covered here yet.
// Source: https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/dp-600

export const DP600_SKILLS_AS_OF = 'October 19, 2026';
export const DP600_STUDY_GUIDE_URL =
  'https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/dp-600';

const l = (href: string, label: string) => ({ href, label });

export const DP600_DOMAINS: Domain[] = [
  {
    id: 'maintain',
    name: 'Maintain a data analytics solution',
    short: 'Maintain',
    weight: '25–30%',
    areas: [
      {
        name: 'Implement security and governance',
        skills: [
          { text: 'Implement workspace-level access controls', links: [l('/docs/power-bi-service/workspaces#workspace-roles', 'Workspace roles')] },
          { text: 'Implement item-level access controls', links: [l('/docs/power-bi-service/sharing-and-permissions#sharing-a-single-item', 'Sharing a single item'), l('/docs/power-bi-service/sharing-and-permissions#semantic-model-permissions', 'Semantic model permissions')] },
          { text: 'Implement row-level, column-level, object-level, and file-level access control', links: [l('/docs/power-bi-service/security', 'Row-level security'), l('/docs/governance/rls-matrix', 'RLS matrix'), l('/docs/fabric/onelake#onelake-security', 'OneLake security')] },
          { text: 'Apply sensitivity labels to items', links: [l('/docs/power-bi-service/sharing-and-permissions#sensitivity-labels', 'Sensitivity labels')] },
          { text: 'Endorse items', links: [l('/docs/power-bi-service/sharing-and-permissions#endorsement-promoted-and-certified', 'Promoted and certified')] },
        ],
      },
      {
        name: 'Maintain the analytics development lifecycle',
        skills: [
          { text: 'Configure version control for a workspace', links: [l('/docs/governance/power-bi-projects-git#fabric-git-integration', 'Fabric Git integration')] },
          { text: 'Create and manage a Power BI Desktop project (.pbip)', links: [l('/docs/governance/power-bi-projects-git', 'Power BI Projects (PBIP)')] },
          { text: 'Create and configure deployment pipelines', links: [l('/docs/power-bi-service/deployment-pipelines', 'Deployment pipelines')] },
          { text: 'Perform impact analysis of downstream dependencies from lakehouses, warehouses, dataflows, and semantic models', links: [l('/docs/governance/lineage-impact-analysis', 'Lineage view and impact analysis')] },
          { text: 'Deploy and manage semantic models by using the XMLA endpoint', links: [l('/docs/power-bi-service/xmla-endpoint', 'XMLA endpoint')] },
          { text: 'Create and update reusable assets, including Power BI template (.pbit) files, Power BI data source (.pbids) files, and shared semantic models', links: [l('/docs/governance/templates-and-pbids', 'Templates, .pbids, and shared models')] },
        ],
      },
    ],
  },
  {
    id: 'prepare',
    name: 'Prepare data',
    short: 'Prepare',
    weight: '45–50%',
    areas: [
      {
        name: 'Get data',
        skills: [
          { text: 'Create a data connection', links: [l('/docs/power-query/introduction', 'Power Query introduction'), l('/docs/power-query/sql-database', 'Sql.Database')] },
          { text: 'Discover data by using OneLake catalog and Real-Time hub', links: [l('/docs/fabric/eventhouse-kql#the-real-time-hub', 'The Real-Time hub')] },
          { text: 'Ingest or access data as needed', links: [l('/docs/fabric/data-factory', 'Data Factory pipelines and Dataflows Gen2'), l('/docs/fabric/onelake#shortcuts-referencing-data-without-copying-it', 'OneLake shortcuts')] },
          { text: 'Choose between different data stores', links: [l('/docs/fabric/data-warehouse#lakehouse-vs-warehouse', 'Lakehouse vs. warehouse'), l('/docs/fabric/lakehouse', 'Lakehouse'), l('/docs/fabric/eventhouse-kql#eventhouse-and-kql-database', 'Eventhouse')] },
          { text: 'Implement OneLake integration for Eventhouse and semantic models', links: [l('/docs/fabric/eventhouse-kql#onelake-availability-the-fabric-wide-route', 'Eventhouse OneLake availability')] },
        ],
      },
      {
        name: 'Transform data',
        skills: [
          { text: 'Create views, functions, and stored procedures', links: [l('/docs/fabric/data-warehouse#a-familiar-sql-surface', 'The warehouse SQL surface')] },
          { text: 'Enrich data by adding new columns or tables', links: [l('/docs/power-query/table-addcolumn', 'Table.AddColumn'), l('/docs/dax/calculated-columns', 'Calculated columns')] },
          { text: 'Implement a star schema for a lakehouse or warehouse', links: [l('/docs/modeling/star-schema', 'Star schema'), l('/docs/fabric/lakehouse#medallion-architecture', 'Medallion architecture')] },
          { text: 'Denormalize data', links: [l('/docs/modeling/dimension-tables', 'Dimension tables'), l('/docs/power-query/merge-queries', 'Merge queries')] },
          { text: 'Aggregate data', links: [l('/docs/power-query/table-group', 'Table.Group'), l('/docs/modeling/aggregations', 'Aggregation tables')] },
          { text: 'Merge or join data', links: [l('/docs/power-query/merge-queries', 'Merge queries'), l('/docs/power-query/merge-vs-append', 'Merge vs. append')] },
          { text: 'Identify and resolve duplicate data, missing data, or null values', links: [l('/docs/power-query/table-distinct', 'Table.Distinct'), l('/docs/power-query/value-type-null', 'Comparing to null'), l('/docs/modeling/referential-integrity', 'Missing keys')] },
          { text: 'Convert column data types', links: [l('/docs/power-query/table-transformcolumntypes', 'Table.TransformColumnTypes')] },
          { text: 'Filter data', links: [l('/docs/power-query/table-selectrows', 'Table.SelectRows')] },
        ],
      },
      {
        name: 'Query and analyze data',
        skills: [
          { text: 'Select, filter, and aggregate data by using the Visual query editor', links: [l('/docs/fabric/data-warehouse#the-visual-query-editor', 'The visual query editor')] },
          { text: 'Select, filter, and aggregate data by using SQL', links: [l('/docs/fabric/data-warehouse#a-familiar-sql-surface', 'T-SQL in the warehouse'), l('/docs/fabric/lakehouse#the-sql-analytics-endpoint', 'SQL analytics endpoint')] },
          { text: 'Select, filter, and aggregate data by using KQL', links: [l('/docs/fabric/eventhouse-kql#reading-a-kql-query', 'Reading a KQL query')] },
          { text: 'Select, filter, and aggregate data by using DAX', links: [l('/docs/dax/summarizecolumns', 'SUMMARIZECOLUMNS'), l('/docs/dax/groupby', 'GROUPBY'), l('/docs/dax/filter', 'FILTER')] },
        ],
      },
    ],
  },
  {
    id: 'model',
    name: 'Implement and manage semantic models',
    short: 'Model',
    weight: '25–30%',
    areas: [
      {
        name: 'Design and build semantic models',
        skills: [
          { text: 'Choose a storage mode', links: [l('/docs/modeling/storage-modes', 'Storage modes'), l('/docs/fabric/direct-lake', 'Direct Lake')] },
          { text: 'Implement a star schema for a semantic model', links: [l('/docs/modeling/star-schema', 'Star schema'), l('/docs/modeling/fact-tables', 'Fact tables')] },
          { text: 'Implement relationships, such as bridge tables and many-to-many relationships', links: [l('/docs/modeling/bridge-tables', 'Bridge tables'), l('/docs/modeling/many-to-many', 'Many-to-many')] },
          { text: 'Write calculations that use DAX variables and functions, such as iterators, table filtering, windowing, and information functions', links: [l('/docs/dax/variables', 'Variables'), l('/docs/dax/iterator', 'Iterators'), l('/docs/dax/filter', 'FILTER'), l('/docs/dax/window-offset', 'WINDOW & OFFSET'), l('/docs/dax/isinscope-hasonevalue', 'ISINSCOPE & HASONEVALUE')] },
          { text: 'Implement calculation groups, dynamic format strings, and field parameters', links: [l('/docs/modeling/calculation-groups', 'Calculation groups'), l('/docs/visuals/field-parameters', 'Field parameters')] },
          { text: 'Identify use cases for and configure large semantic model storage format', links: [l('/docs/power-bi-service/large-semantic-models', 'Large semantic model storage format')] },
          { text: 'Design and build composite models', links: [l('/docs/modeling/composite-models', 'Composite models')] },
        ],
      },
      {
        name: 'Optimize enterprise-scale semantic models',
        skills: [
          { text: 'Implement performance improvements in queries and report visuals', links: [l('/docs/visuals/performance-analyzer', 'Performance Analyzer'), l('/docs/modeling/external-tools', 'DAX Studio')] },
          { text: 'Improve DAX performance', links: [l('/docs/dax/performance', 'DAX performance')] },
          { text: 'Configure Direct Lake, including default fallback and refresh behavior', links: [l('/docs/fabric/direct-lake#when-direct-lake-falls-back-to-directquery', 'Fallback to DirectQuery'), l('/docs/fabric/direct-lake#reframing-instead-of-refresh', 'Reframing')] },
          { text: 'Choose between Direct Lake on OneLake and Direct Lake on SQL analytics endpoint', links: [l('/docs/fabric/direct-lake#when-direct-lake-falls-back-to-directquery', 'Direct Lake on OneLake vs. SQL endpoints')] },
          { text: 'Implement incremental refresh for semantic models', links: [l('/docs/power-bi-service/incremental-refresh', 'Incremental refresh')] },
        ],
      },
    ],
  },
];

export const DP600_LEVELS = DP600_DOMAINS.map((d) => d.short);

export const DP600_QUESTIONS: Exercise[] = [
  // ---- Maintain ----
  {
    id: 'dp-rls-contributor',
    level: 'Maintain',
    title: 'RLS that doesn\'t filter a Contributor',
    setup: 'A semantic model has a Region role, and an analyst is a member of it. The analyst is also a Contributor in the workspace, and still sees every region.',
    question: 'Why?',
    options: [
      { text: 'RLS only filters people with Viewer access, or access through an app or sharing', correct: true, why: 'Admins, Members, and Contributors can edit the content, so RLS doesn\'t restrict them. Give readers Viewer access or an app.' },
      { text: 'The role must be recreated in the Service', why: 'Roles are defined in the model and members are assigned in the Service. Recreating it changes nothing for a Contributor.' },
      { text: 'RLS doesn\'t apply in Fabric workspaces', why: 'RLS applies in Fabric workspaces as in any other. The workspace role is the issue.' },
    ],
    learn: { href: '/blog/rls-works-in-desktop-not-in-service', label: 'RLS works in Desktop, not in the Service' },
  },
  {
    id: 'dp-pbip-gitignore',
    level: 'Maintain',
    title: 'What stays out of the repository',
    setup: 'You save a report as a Power BI Project (.pbip) in a Git repository. Desktop creates a .gitignore file.',
    question: 'Which file does it keep out of Git, so the data isn\'t committed?',
    options: [
      { text: 'cache.abf', correct: true, why: 'cache.abf is the local copy of the model\'s data. The .gitignore excludes it, along with localSettings.json, so the repository holds the definition, not the rows.' },
      { text: 'definition.pbism', why: 'That file describes the semantic model definition and belongs in Git.' },
      { text: 'The TMDL files in the definition folder', why: 'The TMDL files are the model\'s definition: they\'re exactly what you want to version.' },
    ],
    learn: { href: '/docs/governance/power-bi-projects-git#what-git-ignores', label: 'What Git ignores' },
  },
  {
    id: 'dp-git-connect',
    level: 'Maintain',
    title: 'Connecting a workspace to Git',
    setup: 'Your team wants a Fabric workspace synchronized with a branch in an Azure DevOps repository.',
    question: 'Who can connect the workspace to the repository?',
    options: [
      { text: 'A workspace Admin', correct: true, why: 'Only a workspace admin can connect (or disconnect) a workspace. After that, anyone with permission can commit and update.' },
      { text: 'Any workspace Contributor', why: 'Contributors can work with source control once it\'s connected, but can\'t make the connection.' },
      { text: 'Only a Fabric administrator', why: 'The tenant settings must allow Git integration, but connecting a specific workspace is a workspace admin\'s job.' },
    ],
    learn: { href: '/docs/governance/power-bi-projects-git#fabric-git-integration', label: 'Fabric Git integration' },
  },
  {
    id: 'dp-endorse',
    level: 'Maintain',
    title: 'Marking the official model',
    setup: 'Several semantic models in the tenant calculate revenue. One has been reviewed by the data governance team and should be the one everyone uses.',
    question: 'How should it be marked?',
    options: [
      { text: 'Certify it', correct: true, why: 'Certification is for content reviewed against the organization\'s standards, and only people authorized by the admin can certify.' },
      { text: 'Promote it', why: 'Anyone who can edit an item can promote it. It signals "ready to use", not "reviewed and official".' },
      { text: 'Apply a sensitivity label', why: 'Sensitivity labels classify how confidential the data is. They say nothing about which model is authoritative.' },
    ],
    learn: { href: '/docs/power-bi-service/sharing-and-permissions#endorsement-promoted-and-certified', label: 'Promoted and certified' },
  },
  // ---- Prepare ----
  {
    id: 'dp-shortcut',
    level: 'Prepare',
    title: 'Data that\'s already in the lake',
    setup: 'Delta tables already exist in an Azure Data Lake Storage account owned by another team. You need them in your lakehouse without copying the data.',
    question: 'What should you create?',
    options: [
      { text: 'A OneLake shortcut', correct: true, why: 'A shortcut references data where it already lives, so it appears in the lakehouse without a second copy to keep in sync.' },
      { text: 'A pipeline Copy activity', why: 'Copying works, but it duplicates the data and needs a schedule to stay current.' },
      { text: 'A Dataflow Gen2 that loads the tables', why: 'A dataflow also creates a copy, and adds transformation work you don\'t need.' },
    ],
    learn: { href: '/docs/fabric/onelake#shortcuts-referencing-data-without-copying-it', label: 'OneLake shortcuts' },
  },
  {
    id: 'dp-store',
    level: 'Prepare',
    title: 'T-SQL writes',
    setup: 'A team of SQL developers will load and update tables with T-SQL INSERT, UPDATE, and MERGE statements, including multi-table transactions.',
    question: 'Which Fabric item fits best?',
    options: [
      { text: 'A warehouse', correct: true, why: 'The warehouse supports full T-SQL data modification and transactions. It\'s the natural home for SQL-first teams.' },
      { text: 'A lakehouse, writing through its SQL analytics endpoint', why: 'The SQL analytics endpoint of a lakehouse is read-only. Lakehouse tables are written with Spark or dataflows.' },
      { text: 'A semantic model in Import mode', why: 'A semantic model serves reports. It isn\'t a place to load and update source tables with T-SQL.' },
    ],
    learn: { href: '/docs/fabric/data-warehouse#lakehouse-vs-warehouse', label: 'Lakehouse vs. warehouse' },
  },
  {
    id: 'dp-append',
    level: 'Prepare',
    title: 'Monthly files with the same columns',
    setup: 'Twelve monthly sales tables have identical columns. You need one table with all the rows.',
    question: 'Which operation do you use?',
    options: [
      { text: 'Append', correct: true, why: 'Append stacks rows from tables with the same columns, one under the other.' },
      { text: 'Merge', why: 'Merge joins tables side by side on a key, adding columns. It doesn\'t stack rows.' },
      { text: 'Group by', why: 'Group by summarizes rows. It doesn\'t combine separate tables.' },
    ],
    learn: { href: '/docs/power-query/merge-vs-append', label: 'Merge vs. append' },
  },
  {
    id: 'dp-duplicate-key',
    level: 'Prepare',
    title: 'A dimension key that isn\'t unique',
    setup: 'Creating a one-to-many relationship from Product to Sales fails because ProductKey appears twice in the Product table.',
    question: 'What should you fix first?',
    options: [
      { text: 'Remove the duplicate keys in the Product table', correct: true, why: 'The "one" side of a relationship needs unique keys. Find out why the key repeats, then keep one row per product.' },
      { text: 'Set the relationship to many-to-many', why: 'That hides the problem: totals can be filtered by two different product rows with conflicting attributes.' },
      { text: 'Turn on bidirectional filtering', why: 'Filter direction has nothing to do with whether the key is unique.' },
    ],
    learn: { href: '/blog/column-contains-duplicate-value-error', label: 'Column contains a duplicate value' },
  },
  // ---- Model ----
  {
    id: 'dp-incremental-filter',
    level: 'Model',
    title: 'Rows loaded twice',
    setup: 'After setting up incremental refresh, some orders appear twice. The filter step is: each [OrderDate] >= RangeStart and [OrderDate] <= RangeEnd.',
    question: 'What should the filter be?',
    options: [
      { text: '[OrderDate] >= RangeStart and [OrderDate] < RangeEnd', correct: true, why: 'With "=" on both ends, a row exactly on a boundary belongs to two partitions. Use it on one side only.' },
      { text: '[OrderDate] > RangeStart and [OrderDate] < RangeEnd', why: 'Now rows exactly at RangeStart belong to no partition and are lost.' },
      { text: 'Rename the parameters to StartDate and EndDate', why: 'The names RangeStart and RangeEnd are reserved and required. Renaming them breaks incremental refresh.' },
    ],
    learn: { href: '/docs/power-bi-service/incremental-refresh#step-2-filter-the-table', label: 'Filtering with RangeStart and RangeEnd' },
  },
  {
    id: 'dp-calc-group',
    level: 'Model',
    title: 'YTD and prior year for 30 measures',
    setup: 'A model has 30 base measures. Report authors need YTD, prior year, and year-over-year % for each of them.',
    question: 'What keeps this maintainable?',
    options: [
      { text: 'A calculation group with YTD, PY, and YoY % items', correct: true, why: 'One calculation item applies to any measure, so three items replace 90 hand-written measures.' },
      { text: 'Write 90 measures by hand', why: 'It works, but every change to the logic has to be repeated 30 times.' },
      { text: 'A field parameter listing the 30 measures', why: 'A field parameter lets readers pick which measure to show. It doesn\'t create time-intelligence variants.' },
    ],
    learn: { href: '/docs/modeling/calculation-groups', label: 'Calculation groups' },
  },
  {
    id: 'dp-direct-lake',
    level: 'Model',
    title: 'Large Delta tables, no import refresh',
    setup: 'The data lives in large Delta tables in a Fabric lakehouse. Reports must be fast, and the team wants to avoid scheduled import refreshes that copy the data into the model.',
    question: 'Which storage mode fits?',
    options: [
      { text: 'Direct Lake', correct: true, why: 'Direct Lake reads the Delta tables in OneLake directly into memory. Instead of an import refresh, the model is reframed to point at the latest version of the data.' },
      { text: 'Import', why: 'Import is fast to query but copies all the data into the model on every refresh, which the team wants to avoid.' },
      { text: 'DirectQuery to the SQL analytics endpoint', why: 'It avoids copying the data, but every visual sends SQL queries, which is usually slower than Direct Lake.' },
    ],
    learn: { href: '/docs/fabric/direct-lake', label: 'Direct Lake' },
  },
  {
    id: 'dp-slow-visual',
    level: 'Model',
    title: 'Where to start with a slow page',
    setup: 'A report page takes eight seconds to load. You don\'t yet know which visual or measure is responsible.',
    question: 'What should you do first?',
    options: [
      { text: 'Record the page with Performance Analyzer and compare each visual\'s DAX query, visual display, and other time', correct: true, why: 'It shows which visual is slow and whether the time is in the DAX, the drawing, or waiting behind other visuals, so you fix the right layer.' },
      { text: 'Rewrite every measure on the page with variables', why: 'Variables can help, but without measuring first you may be tuning measures that aren\'t the problem.' },
      { text: 'Switch the model to DirectQuery', why: 'DirectQuery usually makes queries slower, not faster.' },
    ],
    learn: { href: '/docs/visuals/performance-analyzer', label: 'Performance Analyzer' },
  },
];
