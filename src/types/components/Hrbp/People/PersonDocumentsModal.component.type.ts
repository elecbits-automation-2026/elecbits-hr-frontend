import type { DocumentOwner } from '@typeDefs/components/Hrbp/EmployeeDocuments/DocumentsPanel.component.type';
import type { Me } from '@typeDefs/services/api/me.api.service.type';

export type PersonDocumentsModalProps = {
  me: Me;
  employee: DocumentOwner;
  onClose: () => void;
};
