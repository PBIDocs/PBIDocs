import { tools } from '@/lib/tools';

// schema.org WebApplication data for a tool page, built from its entry in lib/tools.ts so the
// name and description never drift from the tools hub.
export function ToolJsonLd({ href }: { href: string }) {
  const tool = tools.find((t) => t.href === href);
  if (!tool) throw new Error(`No tool in lib/tools.ts with href ${href}`);
  const url = `https://pbidocs.com${tool.href}`;
  const data = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: tool.title,
    description: tool.description,
    url,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Any (runs in the browser)',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    publisher: { '@type': 'Organization', name: 'PBIDocs', url: 'https://pbidocs.com' },
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
