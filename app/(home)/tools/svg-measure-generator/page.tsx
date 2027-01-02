import type { Metadata } from 'next';
import Link from 'next/link';
import { SvgMeasureGenerator } from '@/components/tools/svg-measure-generator';
import { ToolJsonLd } from '@/components/tool-json-ld';

export const metadata: Metadata = {
  title: 'Power BI SVG Measure Generator',
  description:
    'Generate a DAX measure that draws a progress bar, bullet chart, status pill or sparkline as SVG in a Power BI table or matrix, with a live preview and your own colors, thresholds and size.',
  alternates: {
    canonical: '/tools/svg-measure-generator',
  },
};

export default function SvgMeasureGeneratorPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-16 sm:py-24">
      <ToolJsonLd href="/tools/svg-measure-generator" />
      <h1 className="mb-3 text-4xl font-bold tracking-tight">SVG Measure Generator</h1>
      <p className="mb-10 text-lg text-fd-muted-foreground">
        Progress bars, bullet charts, status pills and sparklines inside a table or matrix, drawn by
        a DAX measure with no custom visual. Pick the graphic, set your measures, colors and
        thresholds, check the preview, and copy the measure.
      </p>

      <SvgMeasureGenerator />

      <div className="mt-14 space-y-3 border-t border-fd-border pt-8 text-sm text-fd-muted-foreground">
        <p>
          Free, with no sign-in and no request limit. Everything runs in your browser, and nothing
          you type is sent anywhere.
        </p>
        <p>
          <strong className="text-fd-foreground">Why rgb() instead of hex colors?</strong> The
          measure returns a <code>data:image/svg+xml</code> URL, and in a URL a <code>#</code> starts
          a fragment, which can cut the image short. Coordinates are rounded to whole numbers for a
          similar reason: DAX turns decimals into text using the model&apos;s locale, and a comma
          decimal mark would break the SVG.
        </p>
        <p>
          How it works, and when HTML is the better choice:{' '}
          <Link href="/docs/visuals/html-svg-measures" className="text-fd-primary hover:underline">
            HTML and SVG Measures
          </Link>
          . Or browse all the{' '}
          <Link href="/tools" className="text-fd-primary hover:underline">
            Power BI tools
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
