import type { PersonRef } from '@typeDefs/services/api/common.api.service.type';
import type { Me } from '@typeDefs/services/api/me.api.service.type';
import type { FormState } from '@typeDefs/pages/Employee/Profile/Profile.page.type';

export const person = (ref: PersonRef) => (ref ? `${ref.name} (${ref.employeeCode})` : '-');
export const dash = (value: string | number | null | undefined) =>
  value === null || value === undefined || value === '' ? '-' : String(value);

/**
 * Records created before the name parts existed only hold the full name,
 * split it for display: two words are first + last for sure; more than two
 * put everything between them in the middle.
 */
const splitName = (full: string): { first: string; middle: string; last: string } => {
  const words = full.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) return { first: words[0] ?? '', middle: '', last: '' };
  if (words.length === 2) return { first: words[0]!, middle: '', last: words[1]! };
  return { first: words[0]!, middle: words.slice(1, -1).join(' '), last: words.at(-1)! };
};

export const toForm = (me: Me): FormState => {
  const parts = me.firstName === null && me.lastName === null ? splitName(me.name) : undefined;
  return {
    firstName: me.firstName ?? parts?.first ?? '',
    middleName: me.middleName ?? parts?.middle ?? '',
    lastName: me.lastName ?? parts?.last ?? '',
    gender: me.gender ?? '',
    dateOfBirth: me.dateOfBirth ?? '',
    phone: me.phone ?? '',
    personalEmail: me.personalEmail ?? '',
    preferredContactEmail: me.preferredContactEmail ?? '',
    currentAddress: me.currentAddress ?? '',
    permanentAddress: me.permanentAddress ?? '',
    workUpdateSheetLink: me.workUpdateSheetLink ?? '',
  };
};

export const orNull = (v: string): string | null => (v.trim() === '' ? null : v.trim());
