import type { NavGroupKey } from '@typeDefs/services/api/me.api.service.type';

/**
 * Which pages (and tabs) a person sees is no longer listed here: the server sends it in
 * `me.navigation`, built from the permission tables (backend `me.navigation.ts`), and
 * PortalShell draws the sidebar from that list. What stays here is how the employee menu is
 * laid out: its headings, in order (learner, 2026-11-05).
 */
export const NAV_GROUP_LABEL: Record<NavGroupKey, string | null> = {
  me: null,
  work: 'Work',
  team: 'My team',
  company: 'Company',
  hiring: 'Hiring',
};
