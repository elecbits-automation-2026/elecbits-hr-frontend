import type { DocumentOwner } from '@typeDefs/components/Hrbp/EmployeeDocuments/DocumentsPanel.component.type';

export type AddDocumentModalProps = {
  /** Whose record it goes on; with none, the form asks. */
  employee?: DocumentOwner;
  onClose: () => void;
};
