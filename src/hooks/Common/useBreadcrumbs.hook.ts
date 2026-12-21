import { useContext } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocation } from 'react-router-dom';

import type { AppSection } from '@constants/Common/auth/portal.constants';
import { EXTRA_TRAILS, SECTION_CRUMB } from '@constants/Common/navigation/breadcrumbs.constants';
import { ADMIN_ROUTE, HR_ROUTE } from '@constants/Common/navigation/routes.constants';
import { queryKeys } from '@constants/Common/queryKeys.constants';
import { BreadcrumbContext } from '@providers/breadcrumb.context';
import * as meApi from '@services/api/me.api.service';
import type { Crumb } from '@typeDefs/hooks/Common/useBreadcrumbs.hook.type';
import type { Me } from '@typeDefs/services/api/me.api.service.type';
import { pagesIn, portalPrefix, prefixOf } from '@utils/sections';

/** A path without its portal prefix: '/employee/my-leaves' -> '/my-leaves', '/admin' -> '/'. */
const bare = (path: string): string => {
  const p = prefixOf(path);
  const rest = p ? path.slice(p.length) : path;
  return rest.replace(/\/+$/, '') || '/';
};

const sectionOf = (prefix: string | undefined, rest: string): AppSection =>
  rest === HR_ROUTE || rest.startsWith(`${HR_ROUTE}/`)
    ? 'hr'
    : prefix === ADMIN_ROUTE
      ? 'admin'
      : 'employee';

/** The sidebar label of the page at `rest` in this section, if it is in the sidebar. */
const labelAt = (me: Me, section: AppSection, rest: string): string | undefined =>
  pagesIn(me, section).find((p) => bare(p.path) === rest)?.label;

/**
 * The trail for the current page: the shell's first step, then the page's own name
 * from `me.navigation` (longest matching path wins). A page can replace it with
 * `useBreadcrumbTrail`. An empty list means "show nothing" (a shell's home page).
 */
export const useBreadcrumbs = (): Crumb[] => {
  const { pathname } = useLocation();
  const { override } = useContext(BreadcrumbContext);
  const { data: me } = useQuery({
    queryKey: queryKeys.me(),
    queryFn: meApi.get,
    staleTime: 60_000,
  });
  if (!me) return [];

  const own = portalPrefix(me);
  const rest = bare(pathname);
  const section = sectionOf(prefixOf(pathname), rest);
  const link = (to?: string) => (to ? `${own}${to === '/' ? '' : to}` || '/' : undefined);
  const first: Crumb = { ...SECTION_CRUMB[section], to: link(SECTION_CRUMB[section].to) };
  const firstRest = SECTION_CRUMB[section].to ?? '/';

  if (override) return [first, ...override];
  const extra = EXTRA_TRAILS.find((t) => rest.startsWith(t.prefix));
  if (extra) {
    return [
      first,
      ...extra.trail.map((c) => ({
        label: c.label || (c.to && labelAt(me, section, c.to)) || '',
        to: link(c.to),
      })),
    ].filter((c) => c.label);
  }
  if (rest === firstRest) return [];

  const page = pagesIn(me, section)
    .filter((p) => {
      const b = bare(p.path);
      return b !== firstRest && (rest === b || rest.startsWith(`${b}/`));
    })
    .sort((a, b) => bare(b.path).length - bare(a.path).length)[0];
  return page ? [first, { label: page.label }] : [];
};
