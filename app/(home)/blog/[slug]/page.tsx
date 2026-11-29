import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DocsBody, DocsDescription, DocsTitle } from 'fumadocs-ui/layouts/docs/page';
import { getMDXComponents } from '@/components/mdx';
import { getBlogPost, getBlogPostImageUrl, getBlogPosts } from '@/lib/blog-source';
import { PageToc } from '@/components/page-toc';
import { Faq } from '@/components/faq';
import { AskAi } from '@/components/ask-ai';
import { DocsCodeBlock } from '@/components/wrappable-codeblock';
import { HealthCheckCta } from '@/components/health-check-cta';

function formatDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export default async function BlogPostPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  const MDX = post.body;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.date,
    url: `https://pbidocs.com/blog/${post.slug}`,
    image: `https://pbidocs.com${getBlogPostImageUrl(post.slug)}`,
    keywords: post.tags?.join(', '),
    author: { '@type': 'Organization', name: 'PBIDocs', url: 'https://pbidocs.com' },
    publisher: { '@type': 'Organization', name: 'PBIDocs', url: 'https://pbidocs.com' },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://pbidocs.com/blog/${post.slug}`,
    },
  };

  const faqJsonLd = post.faq && post.faq.length > 0
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: post.faq.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      }
    : null;

  return (
    <div className="mx-auto w-full min-w-0 max-w-[1600px] px-6 py-16 sm:py-24">
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}
      <div className="mx-auto max-w-3xl lg:max-w-[1100px]">
        <Link
          href="/blog"
          className="text-sm text-fd-muted-foreground hover:text-fd-foreground transition-colors"
        >
          ← Back to Blog
        </Link>

        <div className="mt-10 flex flex-col gap-10 lg:flex-row">
          <article className="min-w-0 max-w-3xl flex-1 overflow-x-hidden">
            <div className="mb-10 border-b border-fd-border pb-6">
              <DocsTitle>{post.title}</DocsTitle>
              <DocsDescription className="mb-0">{post.description}</DocsDescription>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-fd-muted-foreground/80">
                <time dateTime={post.date}>{formatDate(post.date)}</time>
                {post.tags?.map((tag) => (
                  <span key={tag} className="rounded-full border border-fd-border px-2.5 py-0.5">
                    {tag}
                  </span>
                ))}
              </div>
              <div className="mt-4">
                <AskAi pageTitle={post.title} />
              </div>
            </div>

            <DocsBody>
              <MDX components={getMDXComponents({ pre: DocsCodeBlock })} />
            </DocsBody>

            <HealthCheckCta from="blog" />

            {post.faq && post.faq.length > 0 && <Faq items={post.faq} />}
          </article>

          {post.toc.length > 0 && (
            <aside className="hidden w-64 shrink-0 lg:block">
              <div className="sticky top-24">
                <PageToc toc={post.toc} />
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}

export function generateStaticParams() {
  return getBlogPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  return {
    title: post.title,
    description: post.description,
    alternates: {
      canonical: `/blog/${post.slug}`,
    },
    openGraph: {
      title: post.title,
      description: post.description,
      images: getBlogPostImageUrl(post.slug),
    },
  };
}
