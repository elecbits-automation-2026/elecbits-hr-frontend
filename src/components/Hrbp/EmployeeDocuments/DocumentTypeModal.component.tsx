import { useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { EmployeeDocumentType } from '@app-types/api.types';
import ModalShell from '@components/Common/Utilities/ModalShell.component';
import {
  DOCUMENT_TYPES_QUERY_KEY,
  documentTypesApi,
  EMPLOYEE_DOCUMENTS_QUERY_KEY,
} from '@services/api/employeeDocuments.api';
import { apiErrorMessage } from '@utils/apiError';
import { categoryKey, categoryLabel } from './documentLabels';

const inputClass = 'mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm';

/** Add a document type, or edit `type`. */
const DocumentTypeModal = ({
  type,
  categories,
  onClose,
}: {
  type: EmployeeDocumentType | null;
  categories: string[];
  onClose: () => void;
}) => {
  const queryClient = useQueryClient();
  const [name, setName] = useState(type?.name ?? '');
  const [category, setCategory] = useState(type ? categoryLabel(type.category) : '');
  const [issuedBy, setIssuedBy] = useState(type?.issuedBy ?? 'employee');
  const [isMandatory, setIsMandatory] = useState(type?.isMandatory ?? false);

  const save = useMutation({
    mutationFn: () => {
      const input = { name: name.trim(), category: categoryKey(category), issuedBy, isMandatory };
      return type
        ? documentTypesApi.update({ id: type.id, ...input })
        : documentTypesApi.create(input);
    },
    meta: { successMessage: type ? 'Document type saved' : 'Document type added' },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: DOCUMENT_TYPES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: EMPLOYEE_DOCUMENTS_QUERY_KEY });
      onClose();
    },
  });

  return (
    <ModalShell onClose={onClose}>
      <form
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          save.mutate();
        }}
        className='w-full max-w-md space-y-4 rounded-xl bg-white p-6'
      >
        <h2 className='text-lg font-semibold text-slate-800'>
          {type ? 'Edit document type' : 'Add document type'}
        </h2>
        <label className='block text-sm text-slate-600'>
          Name
          <input
            required
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder='e.g. Police Clearance'
            className={inputClass}
          />
        </label>
        <label className='block text-sm text-slate-600'>
          Category
          <input
            required
            maxLength={50}
            list='document-categories'
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder='Pick one or type a new one'
            className={inputClass}
          />
          <datalist id='document-categories'>
            {categories.map((c) => (
              <option key={c} value={categoryLabel(c)} />
            ))}
          </datalist>
        </label>
        <label className='block text-sm text-slate-600'>
          Given by
          <select
            value={issuedBy}
            onChange={(e) => setIssuedBy(e.target.value as EmployeeDocumentType['issuedBy'])}
            className={inputClass}
          >
            <option value='employee'>Employee</option>
            <option value='company'>Company</option>
          </select>
        </label>
        <label className='flex items-center gap-2 text-sm text-slate-700'>
          <input
            type='checkbox'
            checked={isMandatory}
            onChange={(e) => setIsMandatory(e.target.checked)}
          />
          Everyone must have this document
        </label>
        {Boolean(save.error) && (
          <p role='alert' className='text-sm text-red-600'>
            {apiErrorMessage(save.error)}
          </p>
        )}
        <div className='flex justify-end gap-2'>
          <button
            type='button'
            onClick={onClose}
            className='rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50'
          >
            Cancel
          </button>
          <button
            type='submit'
            disabled={save.isPending || !name.trim() || !categoryKey(category)}
            className='rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-500 disabled:opacity-50'
          >
            {save.isPending ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

export default DocumentTypeModal;
