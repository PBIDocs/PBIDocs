'use client';

import { FunctionReference } from '@/components/function-reference';
import { M_CATEGORIES, M_FUNCTIONS } from '@/lib/m-function-reference';

export function MFunctionReference({ requestUrl }: { requestUrl: string }) {
  return (
    <FunctionReference
      functions={M_FUNCTIONS}
      categories={M_CATEGORIES}
      requestUrl={requestUrl}
      placeholder="Search M functions — try Table.Group, Text.Split, List.Generate…"
      searchLabel="Search Power Query M functions"
      upperCaseRequest={false}
    />
  );
}
