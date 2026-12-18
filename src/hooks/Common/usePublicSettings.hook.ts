import { CITATION_MIN_LENGTH } from '@constants/Common/rules.constants';

/**
 * Employee-side hints (work week, leave window, citation minimum). Org settings
 * were removed, so these are the fixed defaults the backend also uses.
 */
export const usePublicSettings = () => ({
  citationMinLength: CITATION_MIN_LENGTH,
  workHours: null,
  workWeek: { saturdays: 'first_third_off' as const, effectiveFrom: '2026-11-01' },
  leaveWindowDays: { earned: 7, vacation_family: 7 },
});
