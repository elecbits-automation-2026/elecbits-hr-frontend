/** employee documents endpoints, relative to API_BASE_URL (`/api/v1`). */
export const EMPLOYEE_DOCUMENTS_ENDPOINTS = {
  /** The kinds of document an employee record holds (employee-document-type:*). */
  types: '/employee-document-types',
  type: (id: string) => `/employee-document-types/${id}`,
  /** Documents on employee records (employee-document:*). */
  documents: '/employee-documents',
  document: (id: string) => `/employee-documents/${id}`,
  review: (id: string) => `/employee-documents/${id}/review`,
  file: (id: string) => `/employee-documents/${id}/file`,
  /** The signed-in person's own (employee-document:view-own). */
  mine: '/employee-documents/me',
  mineFile: (id: string) => `/employee-documents/me/${id}/file`,
  /** Shared uploads: the file goes here first, then is filed under the person. */
  upload: '/uploads/document',
} as const;
