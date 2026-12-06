import Link from 'next/link';
import { Cloud, Server } from 'lucide-react';
import { cn } from '@/lib/cn';

const BADGE: Record<string, string> = {
  '1': 'bg-red-500',
  '2': 'bg-amber-500',
  '3': 'bg-emerald-500',
  '4': 'bg-violet-500',
};

function Badge({ n, className }: { n: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white',
        BADGE[n],
        className,
      )}
    >
      {n}
    </span>
  );
}

function Source({ name, example, n }: { name: string; example: string; n: string }) {
  return (
    <li className="flex items-start gap-2 rounded-lg border border-fd-border bg-fd-background px-3 py-2">
      <Badge n={n} className="mt-0.5" />
      <span className="min-w-0">
        <span className="block text-xs font-semibold">{name}</span>
        <span className="block truncate font-mono text-[11px] text-fd-muted-foreground">{example}</span>
      </span>
    </li>
  );
}

export function GatewaySourcesDiagram() {
  return (
    <div id="gateway-sources-diagram" className="not-prose my-6 rounded-xl border border-fd-border bg-fd-secondary/30 p-3 sm:p-5">
      <p className="mb-1 text-xs font-semibold tracking-wider text-fd-muted-foreground/70 uppercase">
        Which sources need a gateway
      </p>
      <p className="mb-4 text-xs text-fd-muted-foreground">
        The Power BI service refreshes in the cloud. It reaches cloud sources directly; anything on your network or your
        computer needs a gateway to reach it.
      </p>

      <div className="mx-auto mb-3 flex w-fit items-center gap-2 rounded-lg border border-sky-500/50 bg-sky-500/10 px-4 py-2 text-sm font-semibold">
        <Cloud className="size-4 text-sky-600 dark:text-sky-400" /> Power BI service (scheduled refresh)
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-emerald-500/40 p-3">
          <p className="mb-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">Direct, no gateway</p>
          <ol className="list-none space-y-2 pl-0">
            <Source n="3" name="SharePoint or OneDrive, by URL" example="https://contoso.sharepoint.com/sites/…" />
            <Source n="3" name="Cloud databases" example="Azure SQL Database, Fabric lakehouse" />
            <Source n="3" name="Cloud apps and public web APIs" example="Dataverse, Salesforce, https://api…" />
          </ol>
        </div>

        <div className="rounded-lg border border-amber-500/40 p-3">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
            <Server className="size-3.5" /> Through an on-premises data gateway
          </p>
          <ol className="list-none space-y-2 pl-0">
            <Source n="2" name="On-premises databases" example="SQL Server on sqlserver01" />
            <Source n="2" name="Network shares, by UNC path" example="\\fileserver\finance\Budget.xlsx" />
            <Source n="1" name="Files on your computer" example="C:\Users\analyst\Downloads\Sales.xlsx" />
            <Source n="1" name="A synced OneDrive folder" example="C:\Users\analyst\OneDrive - Contoso\…" />
          </ol>
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-dashed border-violet-500/50 px-3 py-2 text-xs">
            <Badge n="4" className="mt-0.5" />
            <span>
              The gateway runs as a <span className="font-semibold">Windows service account</span>, on the gateway
              machine. Paths must exist there, for that account.
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-2 text-xs">
        <div className="flex items-start gap-2">
          <Badge n="1" className="mt-0.5" />
          <p>
            <span className="font-semibold text-red-600 dark:text-red-400">Local paths are the trap</span> — they refresh
            in Desktop because the file is on your disk. A synced OneDrive or SharePoint folder looks like the cloud, but
            its <span className="font-mono">C:\</span> path is local. Connect by its URL instead and no gateway is
            needed; leave it on <span className="font-mono">C:\</span> and the service fails with{' '}
            <Link href="/blog/could-not-find-file-error" className="underline">
              Could not find file
            </Link>
            .
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="2" className="mt-0.5" />
          <p>
            <span className="font-semibold text-amber-700 dark:text-amber-400">On-premises servers and shares</span> need
            a gateway on a machine that can reach them, with the data source added to it and mapped in the semantic
            model&apos;s settings.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="3" className="mt-0.5" />
          <p>
            <span className="font-semibold text-emerald-700 dark:text-emerald-400">Cloud sources</span> connect
            directly, unless they sit behind a private network that the service can&apos;t reach from the internet.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Badge n="4" className="mt-0.5" />
          <p>
            <span className="font-semibold text-violet-600 dark:text-violet-400">Mapped drives don&apos;t exist</span>{' '}
            for the gateway&apos;s service account. Use the UNC path (
            <span className="font-mono">\\server\share</span>), and give that account read access to it.
          </p>
        </div>
      </div>
    </div>
  );
}
