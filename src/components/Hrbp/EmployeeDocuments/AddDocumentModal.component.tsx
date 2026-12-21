import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import ModalShell from '@components/Common/Utilities/ModalShell.component';
import {
  DOCUMENT_TYPES_QUERY_KEY,
  documentTypesApi,
  EMPLOYEE_DOCUMENTS_QUERY_KEY,
  employeeDocumentsApi,
} from '@services/api/employeeDocuments.api';
import { employeesApi } from '@services/api/employees.api';
import { apiErrorMessage } from '@utils/apiError';

const inputClass = 'mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm';

/** The last six financial years (April to March), newest first. */
const financialYears = (): string[] => {
  const now = new Date();
  const start = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
  return Array.from({ length: 6 }, (_, i) => `${start - i}-${start - i + 1}`);
};

/** Upload a file onto someone's record: `employee`'s, or whoever is picked. */
const AddDocumentModal = ({
  employee,
  onClose,
}: {
  employee?: { id: string; name: string };
  onClose: () => void;
}) => {
  const queryClient = useQueryClient();
  const people = useQuery({
    queryKey: ['employees'],
    queryFn: employeesApi.list,
    enabled: !employee,
  });
  const types = useQuery({ queryKey: DOCUMENT_TYPES_QUERY_KEY, queryFn: documentTypesApi.list });
  const [employeeId, setEmployeeId] = useState(employee?.id ?? '');
  const [documentTypeId, setDocumentTypeId] = useState('');
  const [financialYear, setFinancialYear] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const add = useMutation({
    mutationFn: employeeDocumentsApi.add,
    meta: { successMessage: 'Document added' },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EMPLOYEE_DOCUMENTS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: DOCUMENT_TYPES_QUERY_KEY });
      onClose();
    },
  });
  const error = add.error ?? people.error ?? types.error;

  return (
    <ModalShell onClose={onClose}>
      <form
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          if (!file) return;
          add.mutate({ employeeId, documentTypeId, financialYear: financialYear || null, file });
        }}
        className='w-full max-w-md space-y-4 rounded-xl bg-white p-6'
      >
        <h2 className='text-lg font-semibold text-slate-800'>
          {employee ? `Add a document for ${employee.name}` : 'Add a document'}
        </h2>
        {!employee && (
          <label className='block text-sm text-slate-600'>
            Employee
            <select
              required
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              className={inputClass}
            >
              <option value=''>{people.isLoading ? 'Loading…' : 'Choose a person'}</option>
              {(people.data ?? []).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.employeeCode})
                </option>
              ))}
            </select>
          </label>
        )}
        <label className='block text-sm text-slate-600'>
          Document type
          <select
            required
            value={documentTypeId}
            onChange={(e) => setDocumentTypeId(e.target.value)}
            className={inputClass}
          >
            <option value=''>{types.isLoading ? 'Loading…' : 'Choose a type'}</option>
            {(types.data ?? [])
              .filter((t) => t.isActive)
              .map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
          </select>
        </label>
        <label className='block text-sm text-slate-600'>
          Financial year (only for Form 16, salary slips and tax papers)
          <select
            value={financialYear}
            onChange={(e) => setFinancialYear(e.target.value)}
            className={inputClass}
          >
            <option value=''>Not needed</option>
            {financialYears().map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
        </label>
        <label className='block text-sm text-slate-600'>
          File (PDF, Word, JPG or PNG, up to 10 MB)
          <input
            type='file'
            required
            accept='.pdf,.doc,.docx,.jpg,.jpeg,.png'
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className={inputClass}
          />
        </label>
        {Boolean(error) && (
          <p role='alert' className='text-sm text-red-600'>
            {apiErrorMessage(error)}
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
            disabled={add.isPending || !employeeId || !documentTypeId || !file}
            className='rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-500 disabled:opacity-50'
          >
            {add.isPending ? 'Uploading…' : 'Add'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

export default AddDocumentModal;
