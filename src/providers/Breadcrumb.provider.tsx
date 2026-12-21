import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';

import type { Crumb } from '@typeDefs/hooks/Common/useBreadcrumbs.hook.type';
import { BreadcrumbContext } from './breadcrumb.context';

/**
 * Holds a trail a page set for itself (`useBreadcrumbTrail`). It is cleared on every
 * navigation, so one page's trail never shows on the next.
 */
export const BreadcrumbProvider = ({ children }: { children: ReactNode }) => {
  const [override, setOverride] = useState<Crumb[] | null>(null);
  const { pathname } = useLocation();
  useEffect(() => setOverride(null), [pathname]);
  const value = useMemo(() => ({ override, setOverride }), [override]);
  return <BreadcrumbContext.Provider value={value}>{children}</BreadcrumbContext.Provider>;
};
