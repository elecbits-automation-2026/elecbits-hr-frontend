import { useId, useState, type FormEvent } from 'react';

import { PrimaryButton, SecondaryButton } from '@components/Common/Buttons/Buttons.component';
import CheckboxField from '@components/Common/Form/CheckboxField.component';
import InputField from '@components/Common/Form/InputField.component';
import SelectField from '@components/Common/Form/SelectField.component';
import ModalShell from '@components/Common/Utilities/ModalShell.component';
import { ISSUED_BY_OPTIONS } from '@constants/Common/employeeDocuments.constants';
import { useSaveDocumentType } from '@hooks/Hrbp/EmployeeDocuments/mutation/useSaveDocumentType.hook';
import type { DocumentTypeModalProps } from '@typeDefs/components/Hrbp/EmployeeDocuments/DocumentTypeModal.component.type';
import type { EmployeeDocumentType } from '@typeDefs/services/api/employeeDocuments.api.service.type';
import { apiErrorMessage } from '@utils/apiError';
import { categoryKey, categoryLabel } from '@utils/employeeDocuments';

/** Add a document type, or edit `type`. */
const DocumentTypeModal = ({ type, categories, onClose }: DocumentTypeModalProps) => {
  const listId = useId();
  const [name, setName] = useState(type?.name ?? '');
  const [category, setCategory] = useState(type ? categoryLabel(type.category) : '');
  const [issuedBy, setIssuedBy] = useState<EmployeeDocumentType['issuedBy']>(
    type?.issuedBy ?? 'employee',
  );
  const [isMandatory, setIsMandatory] = useState(type?.isMandatory ?? false);
  const { saveDocumentType, isSavingDocumentType, saveDocumentTypeError } =
    useSaveDocumentType(type);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    saveDocumentType(
      { name: name.trim(), category: categoryKey(category), issuedBy, isMandatory },
      { onSuccess: onClose },
    );
  };

  return (
    <ModalShell onClose={onClose}>
      <form onSubmit={submit} className='w-full max-w-md space-y-4 rounded-xl bg-white p-6'>
        <h2 className='text-lg font-semibold text-slate-800'>
          {type ? 'Edit document type' : 'Add document type'}
        </h2>
        <InputField
          label='Name'
          required
          maxLength={100}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder='e.g. Police Clearance'
        />
        <InputField
          label='Category'
          required
          maxLength={50}
          list={listId}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder='Pick one or type a new one'
        />
        <datalist id={listId}>
          {categories.map((c) => (
            <option key={c} value={categoryLabel(c)} />
          ))}
        </datalist>
        <SelectField
          label='Given by'
          value={issuedBy}
          onChange={(e) => setIssuedBy(e.target.value as EmployeeDocumentType['issuedBy'])}
          options={ISSUED_BY_OPTIONS}
        />
        <CheckboxField
          label='Everyone must have this document'
          checked={isMandatory}
          onChange={(e) => setIsMandatory(e.target.checked)}
        />
        {Boolean(saveDocumentTypeError) && (
          <p role='alert' className='text-sm text-red-600'>
            {apiErrorMessage(saveDocumentTypeError)}
          </p>
        )}
        <div className='flex justify-end gap-2'>
          <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
          <PrimaryButton
            type='submit'
            loading={isSavingDocumentType}
            loadingLabel='Saving…'
            disabled={!name.trim() || !categoryKey(category)}
          >
            Save
          </PrimaryButton>
        </div>
      </form>
    </ModalShell>
  );
};

export default DocumentTypeModal;
