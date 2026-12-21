import type {
  CreateEmployeeDocumentTypeInput,
  EmployeeDocument,
  EmployeeDocumentStatus,
  EmployeeDocumentType,
  UpdateEmployeeDocumentTypeInput,
} from '@app-types/api.types';
import { api } from '@utils/axiosInstance';

export const DOCUMENT_TYPES_QUERY_KEY = ['employee-document-types'] as const;
export const EMPLOYEE_DOCUMENTS_QUERY_KEY = ['employee-documents'] as const;

/** The kinds of document an employee record holds (employee-document-type:*). */
export const documentTypesApi = {
  list: async (): Promise<EmployeeDocumentType[]> =>
    (await api.get<EmployeeDocumentType[]>('/employee-document-types')).data,
  create: async (input: CreateEmployeeDocumentTypeInput): Promise<EmployeeDocumentType> =>
    (await api.post<EmployeeDocumentType>('/employee-document-types', input)).data,
  update: async ({
    id,
    ...input
  }: UpdateEmployeeDocumentTypeInput & { id: string }): Promise<EmployeeDocumentType> =>
    (await api.patch<EmployeeDocumentType>(`/employee-document-types/${id}`, input)).data,
  remove: async (id: string): Promise<void> => {
    await api.delete(`/employee-document-types/${id}`);
  },
};

const openFile = async (path: string): Promise<void> => {
  const res = await api.get<Blob>(path, { responseType: 'blob' });
  const url = URL.createObjectURL(res.data);
  window.open(url, '_blank', 'noopener');
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
};

/** Documents on employee records (employee-document:*). */
export const employeeDocumentsApi = {
  /** Everyone's, or one person's. */
  list: async (employeeId?: string): Promise<EmployeeDocument[]> =>
    (await api.get<EmployeeDocument[]>('/employee-documents', { params: { employeeId } })).data,
  /** The signed-in person's own (employee-document:view-own). */
  listMine: async (): Promise<EmployeeDocument[]> =>
    (await api.get<EmployeeDocument[]>('/employee-documents/me')).data,
  /** Upload the file (shared uploads), then file it under the person and the type. */
  add: async (input: {
    employeeId: string;
    documentTypeId: string;
    financialYear: string | null;
    file: File;
  }): Promise<EmployeeDocument> => {
    const { file, ...rest } = input;
    const form = new FormData();
    form.append('files', file);
    const { data } = await api.post<{ files: Array<{ id: string }> }>('/uploads/document', form);
    return (
      await api.post<EmployeeDocument>('/employee-documents', { ...rest, fileId: data.files[0].id })
    ).data;
  },
  review: async ({
    id,
    ...input
  }: {
    id: string;
    status: EmployeeDocumentStatus;
    remarks?: string;
  }): Promise<EmployeeDocument> =>
    (await api.patch<EmployeeDocument>(`/employee-documents/${id}/review`, input)).data,
  remove: async (id: string): Promise<void> => {
    await api.delete(`/employee-documents/${id}`);
  },
  /** Open the file in a new tab. */
  open: (id: string) => openFile(`/employee-documents/${id}/file`),
  openMine: (id: string) => openFile(`/employee-documents/me/${id}/file`),
};
