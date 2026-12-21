import { useContext, useEffect } from 'react';

import { BreadcrumbContext } from '@providers/breadcrumb.context';
import type { Crumb } from '@typeDefs/hooks/Common/useBreadcrumbs.hook.type';

/** For a page whose trail can't be read from the URL (for example, one record's name). */
export const useBreadcrumbTrail = (trail: Crumb[] | null) => {
  const { setOverride } = useContext(BreadcrumbContext);
  const key = JSON.stringify(trail);
  useEffect(() => {
    setOverride(key === 'null' ? null : (JSON.parse(key) as Crumb[]));
  }, [key, setOverride]);
};
