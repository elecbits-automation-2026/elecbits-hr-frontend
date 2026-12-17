import type { Me, NavPage, NavSection, NavTab } from '@app-types/api.types';
import { APP_SECTION, type AppSection } from '@constants/Common/auth/portal.constants';
import type { PermissionKey } from '@constants/Common/auth/permissions.generated';
import {
  ADMIN_ROUTE,
  HOME_ROUTE,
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
  return PORTAL_HOMES.find((to) => allowed.includes(to)) ?? allowed[0] ?? HOME_ROUTE;
};

/** Where a person lands when a page is refused: their home, else HR, else Admin. */
export const landingFor = (me: Me): string => {
  if (canOpenPage(me, 'home')) return HOME_ROUTE;
  if (pagesIn(me, 'hr').length > 0) return hrHomeFor(me);
  if (pagesIn(me, 'admin').length > 0) return ADMIN_ROUTE;
  return HOME_ROUTE;
};

/** Why a whole console was refused. */
export const sectionDeniedReason = (section: AppSection): string =>
  section === APP_SECTION.admin
    ? 'Admin pages are for the company owner and admins.'
    : 'The HR console is for the HR, hiring, payroll and OPS teams.';
