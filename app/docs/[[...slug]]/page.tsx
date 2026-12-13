import { getPageImageUrl, getPageMarkdownUrl, source } from '@/lib/source';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from 'fumadocs-ui/layouts/notebook/page';
import { notFound } from 'next/navigation';
import { getMDXComponents } from '@/components/mdx';
import type { Metadata } from 'next';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { gitConfig } from '@/lib/shared';
import { PageFeedback } from '@/components/page-feedback';
import { AskAi } from '@/components/ask-ai';
import { DocsCodeBlock } from '@/components/wrappable-codeblock';
import { HealthCheckCta } from '@/components/health-check-cta';
import { getBreadcrumbItems } from 'fumadocs-core/breadcrumb';
import { lastModified } from '@/lib/doc-dates';

export default async function Page(props: PageProps<'/docs/[[...slug]]'>) {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const MDX = page.data.body;
  const markdownUrl = getPageMarkdownUrl(page).url;
  const issueTitle = encodeURIComponent(`Docs issue: ${page.data.title}`);
  const issueBody = encodeURIComponent(`Page: https://pbidocs.com${page.url}\n\nDescribe the issue:\n`);

  const breadcrumbItems = getBreadcrumbItems(page.url, source.getPageTree(), {
    includePage: true,
    includeRoot: { url: '/docs' },
  });
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbItems.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: typeof item.name === 'string' ? item.name : String(item.name),
      ...(item.url ? { item: `https://pbidocs.com${item.url}` } : {}),
    })),
  };

  const modified = lastModified(`content/docs/${page.path}`);
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: page.data.title,
    description: page.data.description,
    url: `https://pbidocs.com${page.url}`,
    image: `https://pbidocs.com${getPageImageUrl(page).url}`,
    inLanguage: 'en',
    ...(modified ? { dateModified: modified } : {}),
    author: { '@type': 'Organization', name: 'PBIDocs', url: 'https://pbidocs.com' },
    publisher: { '@type': 'Organization', name: 'PBIDocs', url: 'https://pbidocs.com' },
    mainEntityOfPage: { '@type': 'WebPage', '@id': `https://pbidocs.com${page.url}` },
  };

  return (
    <DocsPage
      toc={page.data.toc}
      full={page.data.full}
      role="main"
      breadcrumb={{ includeRoot: { url: '/docs' }, includePage: true }}
      tableOfContent={{
        container: { role: 'complementary', 'aria-labelledby': 'toc-title' },
        footer: (
          <PageFeedback
            page={page.url}
            editUrl={`https://github.com/${gitConfig.user}/${gitConfig.repo}/edit/${gitConfig.branch}/content/docs/${page.path}`}
            issueUrl={`https://github.com/${gitConfig.user}/${gitConfig.repo}/issues/new?title=${issueTitle}&body=${issueBody}`}
          />
        ),
      }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription className="mb-0">{page.data.description}</DocsDescription>
      <div className="flex flex-row gap-2 items-center border-b pb-6">
        <MarkdownCopyButton markdownUrl={markdownUrl} />
        <ViewOptionsPopover
          markdownUrl={markdownUrl}
          githubUrl={`https://github.com/${gitConfig.user}/${gitConfig.repo}/blob/${gitConfig.branch}/content/docs/${page.path}`}
        />
        <AskAi pageTitle={page.data.title} />
      </div>
      <DocsBody>
        <MDX
          components={getMDXComponents({
            // this allows you to link to other pages with relative file paths
            a: createRelativeLink(source, page),
            // adds an "Ask AI" icon to every code block -- only safe here,
            // since AskAi (the listener) is only mounted on docs pages
            pre: DocsCodeBlock,
          })}
        />
        <HealthCheckCta from="docs" />
      </DocsBody>
    </DocsPage>
  );
}

// The page's <title> for search results. People search "dax divide function" and "power query
// table.group", so function pages say which language they're about. The on-page heading is unchanged.
function searchTitle(section: string | undefined, title: string): string {
  const isFunctionList = /\(\)|^[A-Z][A-Z0-9.]+(,| &| vs)/.test(title);
  if (section === 'dax' && !/\bDAX\b/.test(title)) {
    const single = title.match(/^([A-Z][A-Z0-9.]*)(\(\))?$/);
    if (single) return `DAX ${single[1]} Function`;
    return isFunctionList ? `DAX ${title}` : `${title} in DAX`;
  }
  if (section === 'power-query' && !/Power Query|\bM\b/.test(title)) {
    if (title === 'Introduction') return 'Introduction to Power Query';
    return isFunctionList ? `Power Query ${title}` : `${title} in Power Query`;
  }
  return title;
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(props: PageProps<'/docs/[[...slug]]'>): Promise<Metadata> {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  return {
    title: searchTitle(page.slugs[0], page.data.title),
    description: page.data.description,
    alternates: {
      canonical: page.url,
    },
    openGraph: {
      images: getPageImageUrl(page).url,
    },
  };
}
