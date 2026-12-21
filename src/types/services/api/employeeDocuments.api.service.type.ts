/** Wire types for the employee documents API (mirrors the backend Zod schemas field for field). */

/** A kind of document an employee record can hold. */
export interface EmployeeDocumentType {
  id: string;
  name: string;
  slug: string;
  category: string;
  issuedBy: 'employee' | 'company';
  isMandatory: boolean;
  isActive: boolean;
  /** How many are filed under it now. */
  documents: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEmployeeDocumentTypeInput {
  name: string;
  category: string;
  issuedBy: EmployeeDocumentType['issuedBy'];
  isMandatory: boolean;
}

export type UpdateEmployeeDocumentTypeInput = Partial<CreateEmployeeDocumentTypeInput> & {
  isActive?: boolean;
};

export type EmployeeDocumentStatus = 'pending' | 'verified' | 'rejected';

/** One document on one person's record; the bytes come from its file route. */
export interface EmployeeDocument {
  id: string;
  employee: { id: string; name: string; employeeCode: string | null };
  documentType: { id: string; name: string; category: string };
  file: { id: string; fileName: string; contentType: string; size: number };
  /** e.g. '2026-2027'. */
  financialYear: string | null;
  status: EmployeeDocumentStatus;
  remarks: string | null;
  /** Who verified or rejected it. */
  verifiedByName: string | null;
  verifiedAt: string | null;
  uploadedByName: string | null;
  createdAt: string;
}

/** What the add form sends: the file is uploaded first, then filed under the person. */
export interface AddEmployeeDocumentInput {
  employeeId: string;
  documentTypeId: string;
  financialYear: string | null;
  file: File;
}

export interface ReviewEmployeeDocumentInput {
  status: EmployeeDocumentStatus;
  remarks?: string;
}
