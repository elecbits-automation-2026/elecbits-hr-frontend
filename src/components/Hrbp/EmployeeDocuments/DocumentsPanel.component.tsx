import { useMemo, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { EmployeeDocument, EmployeeDocumentStatus, Me } from '@app-types/api.types';
import ModalShell from '@components/Common/Utilities/ModalShell.component';
import QueryError from '@components/Common/Utilities/QueryError.component';
import { PERMISSIONS } from '@constants/Common/auth/permissions.generated';
import {
  DOCUMENT_TYPES_QUERY_KEY,
  EMPLOYEE_DOCUMENTS_QUERY_KEY,
  employeeDocumentsApi,
} from '@services/api/employeeDocuments.api';
import { holds } from '@utils/sections';
import AddDocumentModal from './AddDocumentModal.component';
import { categoryLabel } from './documentLabels';

const P = PERMISSIONS.EMPLOYEE_DOCUMENT;

const STATUS: Record<EmployeeDocumentStatus, { label: string; tone: string }> = {
  pending: { label: 'To check', tone: 'bg-amber-100 text-amber-700' },
  verified: { label: 'Verified', tone: 'bg-green-50 text-green-700' },
  rejected: { label: 'Rejected', tone: 'bg-red-50 text-red-700' },
};

const selectClass = 'rounded-md border border-slate-300 px-3 py-1.5 text-sm';
const linkClass = 'font-medium text-brand-600 hover:text-brand-500 disabled:opacity-50';

/**
 * Documents: open, verify, reject with a reason, remove, add. Everyone's, or only
 * `employee`'s (People). Each button shows when its permission is held.
 */
const DocumentsPanel = ({ me, employee }: { me: Me; employee?: { id: string; name: string } }) => {
  const queryClient = useQueryClient();
  const docs = useQuery({
    queryKey: [...EMPLOYEE_DOCUMENTS_QUERY_KEY, employee?.id ?? 'everyone'],
    queryFn: () => employeeDocumentsApi.list(employee?.id),
  });
  const [person, setPerson] = useState('');
  const [status, setStatus] = useState<EmployeeDocumentStatus | ''>('');
  const [adding, setAdding] = useState(false);
  const [rejecting, setRejecting] = useState<EmployeeDocument | null>(null);
  const [reason, setReason] = useState('');
  const [confirming, setConfirming] = useState<string | null>(null);

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: EMPLOYEE_DOCUMENTS_QUERY_KEY });
  const open = useMutation({
    mutationFn: (id: string) => employeeDocumentsApi.open(id),
    meta: { errorToast: true },
  });
  const review = useMutation({
    mutationFn: employeeDocumentsApi.review,
    meta: { errorToast: true, successMessage: 'Document updated' },
    onSuccess: () => {
      invalidate();
      setRejecting(null);
    },
  });
  const remove = useMutation({
    mutationFn: employeeDocumentsApi.remove,
    meta: { errorToast: true, successMessage: 'Document removed' },
    onSuccess: () => {
      invalidate();
      queryClient.invalidateQueries({ queryKey: DOCUMENT_TYPES_QUERY_KEY });
    },
    onSettled: () => setConfirming(null),
  });

  const people = useMemo(
    () =>
      [...new Map((docs.data ?? []).map((d) => [d.employee.id, d.employee])).values()].sort(
        (a, b) => a.name.localeCompare(b.name),
      ),
    [docs.data],
  );
  const rows = (docs.data ?? []).filter(
    (d) => (!person || d.employee.id === person) && (!status || d.status === status),
  );

  // Nobody checks their own documents.
  const canCheck = (d: EmployeeDocument) => holds(me, P.VERIFY) && d.employee.id !== me.id;

  if (docs.isLoading) return <p className='text-sm text-slate-500'>Loading…</p>;
  if (docs.error) return <QueryError error={docs.error} />;

  return (
    <div className='space-y-3'>
      <div className='flex flex-wrap items-center gap-3'>
        {!employee && (
          <select
            aria-label='Show one person'
            value={person}
            onChange={(e) => setPerson(e.target.value)}
            className={selectClass}
          >
            <option value=''>Everyone</option>
            {people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        )}
        <select
          aria-label='Show one status'
          value={status}
          onChange={(e) => setStatus(e.target.value as EmployeeDocumentStatus | '')}
          className={selectClass}
        >
          <option value=''>Any status</option>
          {Object.entries(STATUS).map(([key, s]) => (
            <option key={key} value={key}>
              {s.label}
            </option>
          ))}
        </select>
        {holds(me, P.CREATE) && (
          <button
            type='button'
            onClick={() => setAdding(true)}
            className='rounded-md bg-brand-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-brand-500'
          >
            Add document
          </button>
        )}
      </div>

      {rows.length === 0 ? (
        <p className='rounded-md border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500'>
          {person || status ? 'Nothing matches.' : 'No documents yet.'}
        </p>
      ) : (
        <div className='overflow-x-auto rounded-lg border border-slate-200 bg-white'>
          <table className='min-w-full text-sm'>
            <thead className='bg-slate-50 text-left text-xs text-slate-500'>
              <tr>
                {!employee && <th className='px-3 py-2 font-medium'>Person</th>}
                <th className='px-3 py-2 font-medium'>Document</th>
                <th className='px-3 py-2 font-medium'>Year</th>
                <th className='px-3 py-2 font-medium'>Status</th>
                <th className='px-3 py-2 font-medium'>Added by</th>
                <th className='px-3 py-2' />
              </tr>
            </thead>
            <tbody className='divide-y divide-slate-100'>
              {rows.map((d) => (
                <tr key={d.id}>
                  {!employee && (
                    <td className='px-3 py-2'>
                      <p className='font-medium text-slate-800'>{d.employee.name}</p>
                      <p className='text-xs text-slate-500'>{d.employee.employeeCode}</p>
                    </td>
                  )}
                  <td className='px-3 py-2'>
                    <p className='text-slate-800'>{d.documentType.name}</p>
                    <p className='text-xs text-slate-500'>
                      {categoryLabel(d.documentType.category)}
                    </p>
                  </td>
                  <td className='px-3 py-2 text-slate-600'>{d.financialYear ?? '-'}</td>
                  <td className='px-3 py-2'>
                    <span className={`rounded px-1.5 py-0.5 text-[11px] ${STATUS[d.status].tone}`}>
                      {STATUS[d.status].label}
                    </span>
                    {d.verifiedByName && (
                      <p className='mt-1 text-xs text-slate-500'>by {d.verifiedByName}</p>
                    )}
                    {d.remarks && <p className='mt-1 text-xs text-slate-500'>{d.remarks}</p>}
                  </td>
                  <td className='px-3 py-2 text-slate-600'>{d.uploadedByName ?? '-'}</td>
                  <td className='px-3 py-2'>
                    <div className='flex items-center justify-end gap-3 text-xs'>
                      <button
                        type='button'
                        disabled={open.isPending}
                        onClick={() => open.mutate(d.id)}
                        className={linkClass}
                      >
                        Open
                      </button>
                      {canCheck(d) && d.status !== 'verified' && (
                        <button
                          type='button'
                          disabled={review.isPending}
                          onClick={() => review.mutate({ id: d.id, status: 'verified' })}
                          className={linkClass}
                        >
                          Verify
                        </button>
                      )}
                      {canCheck(d) && d.status !== 'rejected' && (
                        <button
                          type='button'
                          onClick={() => {
                            setReason('');
                            setRejecting(d);
                          }}
                          className='text-slate-600 hover:text-red-600'
                        >
                          Reject
                        </button>
                      )}
                      {holds(me, P.DELETE) &&
                        (confirming === d.id ? (
                          <>
                            <button
                              type='button'
                              disabled={remove.isPending}
                              onClick={() => remove.mutate(d.id)}
                              className='font-medium text-red-600 hover:text-red-700 disabled:opacity-50'
                            >
                              Yes, remove
                            </button>
                            <button
                              type='button'
                              onClick={() => setConfirming(null)}
                              className='text-slate-500 hover:text-slate-600'
                            >
                              Keep
                            </button>
                          </>
                        ) : (
                          <button
                            type='button'
                            onClick={() => setConfirming(d.id)}
                            className='text-slate-500 hover:text-red-600'
                          >
                            Remove
                          </button>
                        ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {adding && <AddDocumentModal employee={employee} onClose={() => setAdding(false)} />}
      {rejecting && (
        <ModalShell onClose={() => setRejecting(null)}>
          <form
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              review.mutate({ id: rejecting.id, status: 'rejected', remarks: reason.trim() });
            }}
            className='w-full max-w-md space-y-4 rounded-xl bg-white p-6'
          >
            <h2 className='text-lg font-semibold text-slate-800'>
              Reject {rejecting.documentType.name} from {rejecting.employee.name}
            </h2>
            <label className='block text-sm text-slate-600'>
              What is wrong with it?
              <textarea
                required
                rows={3}
                maxLength={1000}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className='mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm'
              />
            </label>
            <div className='flex justify-end gap-2'>
              <button
                type='button'
                onClick={() => setRejecting(null)}
                className='rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50'
              >
                Cancel
              </button>
              <button
                type='submit'
                disabled={review.isPending || !reason.trim()}
                className='rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50'
              >
                Reject
              </button>
            </div>
          </form>
        </ModalShell>
      )}
    </div>
  );
};

export default DocumentsPanel;
