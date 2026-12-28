'use client';

import { FunctionReference } from '@/components/function-reference';
import { DAX_CATEGORIES, DAX_FUNCTIONS } from '@/lib/dax-function-reference';

export function DaxFunctionReference({ requestUrl }: { requestUrl: string }) {
  return (
    <FunctionReference
      functions={DAX_FUNCTIONS}
      categories={DAX_CATEGORIES}
      requestUrl={requestUrl}
      placeholder="Search functions — try CALCULATE, DIVIDE, SAMEPERIODLASTYEAR…"
      searchLabel="Search DAX functions"
    />
  );
}
