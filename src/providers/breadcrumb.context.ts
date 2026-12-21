import { createContext } from 'react';

import type { BreadcrumbContextValue } from '@typeDefs/providers/Breadcrumb.provider.type';

/** Shared by `BreadcrumbProvider` and the breadcrumb hooks. */
export const BreadcrumbContext = createContext<BreadcrumbContextValue>({
  override: null,
  setOverride: () => undefined,
});
