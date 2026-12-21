import type {
  AddEmployeeDocumentInput,
  CreateEmployeeDocumentTypeInput,
  EmployeeDocument,
  EmployeeDocumentType,
  ReviewEmployeeDocumentInput,
  UpdateEmployeeDocumentTypeInput,
} from '@typeDefs/services/api/employeeDocuments.api.service.type';
import type { DownloadedFile } from '@typeDefs/services/api/file.api.service.type';
import { EMPLOYEE_DOCUMENTS_ENDPOINTS } from '@constants/Common/api/employeeDocuments.api.constants';
import { getFile } from '@services/api/file.api.service';
import { api } from '@utils/axiosInstance';
/**
 * Employee documents: the kinds of document a record holds (employee-document-type:*) and
 * the documents on each person's record (employee-document:*).
 */

export const listTypes = async (): Promise<EmployeeDocumentType[]> =>
  (await api.get<EmployeeDocumentType[]>(EMPLOYEE_DOCUMENTS_ENDPOINTS.types)).data;

export const createType = async (
  input: CreateEmployeeDocumentTypeInput,
): Promise<EmployeeDocumentType> =>
  (await api.post<EmployeeDocumentType>(EMPLOYEE_DOCUMENTS_ENDPOINTS.types, input)).data;

export const updateType = async (
  id: string,
  input: UpdateEmployeeDocumentTypeInput,
): Promise<EmployeeDocumentType> =>
  (await api.patch<EmployeeDocumentType>(EMPLOYEE_DOCUMENTS_ENDPOINTS.type(id), input)).data;

export const removeType = async (id: string): Promise<void> => {
  await api.delete(EMPLOYEE_DOCUMENTS_ENDPOINTS.type(id));
};

/** Everyone's, or one person's. */
export const list = async (employeeId?: string): Promise<EmployeeDocument[]> =>
  (
    await api.get<EmployeeDocument[]>(EMPLOYEE_DOCUMENTS_ENDPOINTS.documents, {
      params: { employeeId },
    })
  ).data;

/** The signed-in person's own (employee-document:view-own). */
export const listMine = async (): Promise<EmployeeDocument[]> =>
  (await api.get<EmployeeDocument[]>(EMPLOYEE_DOCUMENTS_ENDPOINTS.mine)).data;

/** Upload the file (shared uploads), then file it under the person and the type. */
export const add = async ({
  file,
  ...rest
}: AddEmployeeDocumentInput): Promise<EmployeeDocument> => {
  const form = new FormData();
  form.append('files', file);
  const { data } = await api.post<{ files: Array<{ id: string }> }>(
    EMPLOYEE_DOCUMENTS_ENDPOINTS.upload,
    form,
  );
  return (
    await api.post<EmployeeDocument>(EMPLOYEE_DOCUMENTS_ENDPOINTS.documents, {
      ...rest,
      fileId: data.files[0].id,
    })
  ).data;
};

export const review = async (
  id: string,
  input: ReviewEmployeeDocumentInput,
): Promise<EmployeeDocument> =>
  (await api.patch<EmployeeDocument>(EMPLOYEE_DOCUMENTS_ENDPOINTS.review(id), input)).data;

export const remove = async (id: string): Promise<void> => {
  await api.delete(EMPLOYEE_DOCUMENTS_ENDPOINTS.document(id));
};

/** A document's file (HR), to open in a new tab. */
export const file = (id: string): Promise<DownloadedFile> =>
  getFile(EMPLOYEE_DOCUMENTS_ENDPOINTS.file(id), 'document');

/** One of the caller's own documents' file. */
export const mineFile = (id: string): Promise<DownloadedFile> =>
  getFile(EMPLOYEE_DOCUMENTS_ENDPOINTS.mineFile(id), 'document');
