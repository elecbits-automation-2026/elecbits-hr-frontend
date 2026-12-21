import type { AppSection } from '@constants/Common/auth/portal.constants';
import type { Crumb } from '@typeDefs/hooks/Common/useBreadcrumbs.hook.type';

/**
 * Breadcrumb trails. Page names come from `me.navigation` (the same labels as the
 * sidebar), so only the first step of each shell and the pages that are not in the
 * sidebar are listed here. Paths are written without the portal prefix
 * (/employee, /system, /admin); the hook adds the person's own.
 */
export const SECTION_CRUMB: Record<AppSection, Crumb> = {
  employee: { label: 'Home', to: '/' },
  hr: { label: 'HR', to: '/hr' },
  admin: { label: 'Admin', to: '/' },
};

/** Pages reached from inside another page, matched by the start of their path. */
export const EXTRA_TRAILS: { prefix: string; trail: Crumb[] }[] = [
  {
    prefix: '/org/employees/',
    // An empty label is filled with the page's own name from `me.navigation`.
    trail: [{ label: '', to: '/org' }, { label: 'Colleague' }],
  },
];
