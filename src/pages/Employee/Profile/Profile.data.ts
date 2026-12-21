export const PROFILE_TABS = [
  { key: 'overview', label: 'Overview' },
  { key: 'company', label: 'Company' },
  { key: 'joining', label: 'Joining' },
  { key: 'contacts', label: 'Contacts' },
  { key: 'address', label: 'Address' },
  { key: 'onboarding', label: 'Onboarding' },
  { key: 'documents', label: 'Documents' },
  { key: 'salary', label: 'Salary & Bank' },
  { key: 'assets', label: 'Assets' },
  { key: 'exit', label: 'Exit' },
] as const;

const asOptions = (values: string[]) => values.map((v) => ({ value: v, label: v }));

export const GENDER_OPTIONS = asOptions(['Male', 'Female', 'Other', 'Prefer not to say']);
export const CONTACT_EMAIL_OPTIONS = asOptions(['company', 'personal']);
