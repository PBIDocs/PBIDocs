import type { MetadataRoute } from 'next';
import { source } from '@/lib/source';
import { getBlogPosts } from '@/lib/blog-source';
import { getTutorials } from '@/lib/tutorial-source';

export const dynamic = 'force-static';

const baseUrl = 'https://pbidocs.com';

export default function sitemap(): MetadataRoute.Sitemap {
  const docs = source.getPages().map((page) => ({
    url: `${baseUrl}${page.url}`,
    lastModified: new Date(),
  }));

  const posts = getBlogPosts().map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.date),
  }));

  const tutorials = getTutorials().map((tutorial) => ({
    url: `${baseUrl}/tutorials/${tutorial.slug}`,
    lastModified: new Date(tutorial.date),
  }));

  return [
    { url: baseUrl, lastModified: new Date() },
    { url: `${baseUrl}/changelog`, lastModified: new Date() },
    { url: `${baseUrl}/errors`, lastModified: new Date() },
    { url: `${baseUrl}/dax-functions`, lastModified: new Date() },
    { url: `${baseUrl}/m-functions`, lastModified: new Date() },
    { url: `${baseUrl}/faq`, lastModified: new Date() },
    { url: `${baseUrl}/about`, lastModified: new Date() },
    { url: `${baseUrl}/contact`, lastModified: new Date() },
    { url: `${baseUrl}/terms`, lastModified: new Date() },
    { url: `${baseUrl}/privacy`, lastModified: new Date() },
    { url: `${baseUrl}/blog`, lastModified: new Date() },
    { url: `${baseUrl}/tutorials`, lastModified: new Date() },
    { url: `${baseUrl}/health-check`, lastModified: new Date() },
    { url: `${baseUrl}/model-review`, lastModified: new Date() },
    { url: `${baseUrl}/aws-costs`, lastModified: new Date() },
    { url: `${baseUrl}/tools`, lastModified: new Date() },
    { url: `${baseUrl}/tools/dax-formula-builder`, lastModified: new Date() },
    { url: `${baseUrl}/tools/dax-syntax-checker`, lastModified: new Date() },
    { url: `${baseUrl}/tools/aws-bill-check`, lastModified: new Date() },
    { url: `${baseUrl}/tools/date-table-generator`, lastModified: new Date() },
    { url: `${baseUrl}/tools/time-intelligence-generator`, lastModified: new Date() },
    { url: `${baseUrl}/tools/format-string-builder`, lastModified: new Date() },
    { url: `${baseUrl}/tools/field-parameter-generator`, lastModified: new Date() },
    { url: `${baseUrl}/tools/evm-calculator`, lastModified: new Date() },
    { url: `${baseUrl}/tools/schedule-risk-simulator`, lastModified: new Date() },
    { url: `${baseUrl}/tools/tpm-margin-calculator`, lastModified: new Date() },
    { url: `${baseUrl}/tools/reliability-calculator`, lastModified: new Date() },
    { url: `${baseUrl}/tools/control-chart-builder`, lastModified: new Date() },
    { url: `${baseUrl}/tools/pareto-chart-builder`, lastModified: new Date() },
    { url: `${baseUrl}/tools/weibull-analysis`, lastModified: new Date() },
    { url: `${baseUrl}/tools/reliability-growth-calculator`, lastModified: new Date() },
    { url: `${baseUrl}/tools/fracas-backlog`, lastModified: new Date() },
    { url: `${baseUrl}/tools/risk-matrix-builder`, lastModified: new Date() },
    { url: `${baseUrl}/tools/fmea-calculator`, lastModified: new Date() },
    { url: `${baseUrl}/tools/traceability-matrix-builder`, lastModified: new Date() },
    { url: `${baseUrl}/playground`, lastModified: new Date() },
    { url: `${baseUrl}/dax-practice`, lastModified: new Date() },
    { url: `${baseUrl}/pl-300`, lastModified: new Date() },
    { url: `${baseUrl}/dp-600`, lastModified: new Date() },
    { url: `${baseUrl}/interview-questions`, lastModified: new Date() },
    { url: `${baseUrl}/pricing`, lastModified: new Date() },
    ...docs,
    ...posts,
    ...tutorials,
  ];
}
