import type { EmployeeDocument } from '@typeDefs/services/api/employeeDocuments.api.service.type';

export type RejectDocumentModalProps = {
  document: EmployeeDocument;
  onClose: () => void;
};
