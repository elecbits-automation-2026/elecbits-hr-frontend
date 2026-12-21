import type { Me, NavPage, NavSection, NavTab } from '@typeDefs/services/api/me.api.service.type';
import { APP_SECTION, type AppSection } from '@constants/Common/auth/portal.constants';
import type { PermissionKey } from '@constants/Common/auth/permissions.generated';
import {
  ADMIN_ROUTE,
  EMPLOYEE_PORTAL_ROUTE,
  SYSTEM_PORTAL_ROUTE,
  HR_ASSETS_ROUTE,
  HR_HIRING_ROUTE,
  HR_PAYROLL_ROUTE,
  HR_PEOPLE_ROUTE,
} from '@constants/Common/navigation/routes.constants';

/**
 * The ONE place that answers "may this person see this page or tab" on the frontend. The
 * answer comes from the server: `me.navigation` lists the pages (and the tabs inside them)
 * the person's permissions open (backend `me.navigation.ts`), so the sidebar, the route
 * guard and every page's tabs draw from the same list and never hardcode who sees what.
 * The backend still checks every request; this is visibility only.
 */

/** Every portal's URL prefix. */
export const PORTAL_PREFIXES = [EMPLOYEE_PORTAL_ROUTE, SYSTEM_PORTAL_ROUTE, ADMIN_ROUTE] as const;

/** The URL prefix of this person's portal: /employee, /system or /admin. */
export const portalPrefix = (me: Pick<Me, 'portalType'>): string =>
  me.portalType === 'admin'
    ? ADMIN_ROUTE
    : me.portalType === 'system'
      ? SYSTEM_PORTAL_ROUTE
      : EMPLOYEE_PORTAL_ROUTE;

/** The portal prefix `path` starts with, if any. */
export const prefixOf = (path: string): string | undefined =>
  PORTAL_PREFIXES.find((p) => path === p || path.startsWith(`${p}/`));

/**
 * `path` under this person's portal: '/hr/people' -> '/employee/hr/people', '/' -> '/employee'.
 * A path already under a portal prefix is moved to this person's own.
 */
export const inPortal = (me: Pick<Me, 'portalType'>, path: string): string => {
  const own = portalPrefix(me);
  const found = prefixOf(path);
  const rest = found ? path.slice(found.length) : path;
  return rest === '' || rest === '/' ? own : `${own}${rest}`;
};

/** The pages of one console this person may open, in menu order. */
export const pagesIn = (me: Me, section: NavSection): NavPage[] =>
  me.navigation.pages.filter((p) => p.section === section);

/** May this person open the page with this catalogue key (e.g. `my-team`)? */
export const canOpenPage = (me: Me, page: string): boolean =>
  me.navigation.pages.some((p) => p.key === page);

/** The tabs of a page this person may open, in order (empty when the page has none). */
export const tabsFor = (me: Me | undefined, page: string): NavTab[] =>
  me?.navigation.pages.find((p) => p.key === page)?.tabs ?? [];

/** Does this person see the tab `tab` on `page`? */
export const hasTab = (me: Me | undefined, page: string, tab: string): boolean =>
  tabsFor(me, page).some((t) => t.key === tab);

/** May this person enter a console: Employee for everyone, HR and Admin when they open a page. */
export const canEnterSection = (me: Me, section: AppSection): boolean =>
  section === APP_SECTION.employee || pagesIn(me, section).length > 0;

/**
 * Does this person hold `key`? Admin accounts hold everything. For buttons and actions inside
 * a page; which pages and tabs show comes from `me.navigation`.
 */
export const holds = (me: Me, key: PermissionKey): boolean =>
  me.portalType === 'admin' || me.permissions.includes(key);

/** Holds at least one of `keys`. */
export const holdsAny = (me: Me, keys: readonly PermissionKey[]): boolean =>
  keys.some((k) => holds(me, k));

/** Each HR team's own main page, in the order a person in several teams lands. */
const PORTAL_HOMES = [HR_PEOPLE_ROUTE, HR_HIRING_ROUTE, HR_PAYROLL_ROUTE, HR_ASSETS_ROUTE];

/** The HR page this person starts on: their own team's main page, else their first HR page. */
export const hrHomeFor = (me: Me): string => {
  const allowed = pagesIn(me, 'hr').map((p) => p.path);
  // Paths in me.navigation already carry the portal prefix (backend me.navigation).
  const home = PORTAL_HOMES.map((to) => inPortal(me, to)).find((to) => allowed.includes(to));
  return home ?? allowed[0] ?? portalPrefix(me);
};

/** Where a person lands when a page is refused: their home, else HR, else Admin. */
export const landingFor = (me: Me): string => {
  if (me.portalType === 'admin') return ADMIN_ROUTE;
  if (canOpenPage(me, 'home')) return portalPrefix(me);
  if (pagesIn(me, 'hr').length > 0) return hrHomeFor(me);
  return portalPrefix(me);
};

/** Why a whole console was refused. */
export const sectionDeniedReason = (section: AppSection): string =>
  section === APP_SECTION.admin
    ? 'Admin pages are for the company owner and admins.'
    : 'The HR console is for the HR, hiring, payroll and OPS teams.';
