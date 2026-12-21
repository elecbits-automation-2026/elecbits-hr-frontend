import type { EmployeeDocumentType } from '@typeDefs/services/api/employeeDocuments.api.service.type';

export type DocumentTypeModalProps = {
  /** The type being edited; null adds a new one. */
  type: EmployeeDocumentType | null;
  /** The categories in use, offered as suggestions. */
  categories: string[];
  onClose: () => void;
};
