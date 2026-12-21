import type { PROFILE_TABS } from '@pages/Employee/Profile/Profile.data';

/** The editable fields, as the form holds them ('' = unset). */
export interface FormState {
  firstName: string;
  middleName: string;
  lastName: string;
  gender: string;
  dateOfBirth: string;
  phone: string;
  personalEmail: string;
  preferredContactEmail: string;
  currentAddress: string;
  permanentAddress: string;
  workUpdateSheetLink: string;
}

/** One of the profile page's tabs. */
export type ProfileTabKey = (typeof PROFILE_TABS)[number]['key'];
