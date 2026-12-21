import type { ReviewEmployeeDocumentInput } from '@typeDefs/services/api/employeeDocuments.api.service.type';

/** Verify a document, or reject it with a reason. */
export type ReviewEmployeeDocumentVars = ReviewEmployeeDocumentInput & { id: string };
