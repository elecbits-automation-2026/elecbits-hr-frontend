import { useState, type FormEvent } from 'react';

import { PrimaryButton, SecondaryButton } from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import SelectField from '@components/Common/Form/SelectField.component';
import ModalShell from '@components/Common/Utilities/ModalShell.component';
import { DOCUMENT_FILE_ACCEPT } from '@constants/Common/employeeDocuments.constants';
import { useAddEmployeeDocument } from '@hooks/Hrbp/EmployeeDocuments/mutation/useAddEmployeeDocument.hook';
import { useDocumentPeople } from '@hooks/Hrbp/EmployeeDocuments/query/useDocumentPeople.hook';
import { useDocumentTypes } from '@hooks/Hrbp/EmployeeDocuments/query/useDocumentTypes.hook';
import type { AddDocumentModalProps } from '@typeDefs/components/Hrbp/EmployeeDocuments/AddDocumentModal.component.type';
import { apiErrorMessage } from '@utils/apiError';
import { financialYears } from '@utils/employeeDocuments';

/** Upload a file onto someone's record: `employee`'s, or whoever is picked. */
const AddDocumentModal = ({ employee, onClose }: AddDocumentModalProps) => {
  const { people, isLoadingPeople, peopleError } = useDocumentPeople(!employee);
  const { documentTypes, isLoadingDocumentTypes, documentTypesError } = useDocumentTypes();
  const { addEmployeeDocument, isAddingEmployeeDocument, addEmployeeDocumentError } =
    useAddEmployeeDocument();
  const [employeeId, setEmployeeId] = useState(employee?.id ?? '');
  const [documentTypeId, setDocumentTypeId] = useState('');
  const [financialYear, setFinancialYear] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const error = addEmployeeDocumentError ?? peopleError ?? documentTypesError;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!file) return;
    addEmployeeDocument(
      { employeeId, documentTypeId, financialYear: financialYear || null, file },
      { onSuccess: onClose },
    );
  };

  return (
    <ModalShell onClose={onClose}>
      <form onSubmit={submit} className='w-full max-w-md space-y-4 rounded-xl bg-white p-6'>
        <h2 className='text-lg font-semibold text-slate-800'>
          {employee ? `Add a document for ${employee.name}` : 'Add a document'}
        </h2>
        {!employee && (
          <SelectField
            label='Employee'
            required
            value={employeeId}
            onChange={(e) => setEmployeeId(e.target.value)}
            placeholder={isLoadingPeople ? 'Loading people' : 'Choose a person'}
            options={(people ?? []).map((p) => ({
              value: p.id,
              label: `${p.name} (${p.employeeCode})`,
            }))}
          />
        )}
        <SelectField
          label='Document type'
          required
          value={documentTypeId}
          onChange={(e) => setDocumentTypeId(e.target.value)}
          placeholder={isLoadingDocumentTypes ? 'Loading types' : 'Choose a type'}
          options={(documentTypes ?? [])
            .filter((t) => t.isActive)
            .map((t) => ({ value: t.id, label: t.name }))}
        />
        <SelectField
          label='Financial year (only for Form 16, salary slips and tax papers)'
          value={financialYear}
          onChange={(e) => setFinancialYear(e.target.value)}
          placeholder='Not needed'
          options={financialYears().map((y) => ({ value: y, label: y }))}
        />
        <InputField
          label='File (PDF, Word, JPG or PNG, up to 10 MB)'
          type='file'
          required
          accept={DOCUMENT_FILE_ACCEPT}
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
        {Boolean(error) && (
          <p role='alert' className='text-sm text-red-600'>
            {apiErrorMessage(error)}
          </p>
        )}
        <div className='flex justify-end gap-2'>
          <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
          <PrimaryButton
            type='submit'
            loading={isAddingEmployeeDocument}
            loadingLabel='Uploading…'
            disabled={!employeeId || !documentTypeId || !file}
          >
            Add
          </PrimaryButton>
        </div>
      </form>
    </ModalShell>
  );
};

export default AddDocumentModal;
