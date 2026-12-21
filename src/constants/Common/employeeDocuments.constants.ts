import type { EmployeeDocumentStatus } from '@typeDefs/services/api/employeeDocuments.api.service.type';

type StatusLook = Record<EmployeeDocumentStatus, { label: string; tone: string }>;

/** A document's status as HR sees it (Employee documents, People). */
export const HR_DOCUMENT_STATUS: StatusLook = {
  pending: { label: 'To check', tone: 'bg-amber-100 text-amber-700' },
  verified: { label: 'Verified', tone: 'bg-green-50 text-green-700' },
  rejected: { label: 'Rejected', tone: 'bg-red-50 text-red-700' },
};

/** A document's status as its owner sees it (My profile). */
export const MY_DOCUMENT_STATUS: StatusLook = {
  pending: { label: 'Being checked', tone: 'bg-amber-100 text-amber-700' },
  verified: { label: 'Verified', tone: 'bg-green-50 text-green-700' },
  rejected: { label: 'Rejected', tone: 'bg-red-50 text-red-700' },
};

/** Who gives a document of this type. */
export const ISSUED_BY_OPTIONS = [
  { value: 'employee', label: 'Employee' },
  { value: 'company', label: 'Company' },
] as const;

/** The file kinds the shared upload takes. */
export const DOCUMENT_FILE_ACCEPT = '.pdf,.doc,.docx,.jpg,.jpeg,.png';
