import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { EmployeeDocumentType, Me } from '@app-types/api.types';
import QueryError from '@components/Common/Utilities/QueryError.component';
import { PERMISSIONS } from '@constants/Common/auth/permissions.generated';
import { DOCUMENT_TYPES_QUERY_KEY, documentTypesApi } from '@services/api/employeeDocuments.api';
import { holds } from '@utils/sections';
import { categoryLabel } from './documentLabels';
import DocumentTypeModal from './DocumentTypeModal.component';

const P = PERMISSIONS.EMPLOYEE_DOCUMENT_TYPE;

/** The document type list: add, edit, turn on or off, delete one never used. */
const DocumentTypesPanel = ({ me }: { me: Me }) => {
  const queryClient = useQueryClient();
  const types = useQuery({ queryKey: DOCUMENT_TYPES_QUERY_KEY, queryFn: documentTypesApi.list });
  const [search, setSearch] = useState('');
  // null: closed; 'new': adding; a type: editing it.
  const [editing, setEditing] = useState<EmployeeDocumentType | 'new' | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: DOCUMENT_TYPES_QUERY_KEY });
  const toggle = useMutation({
    mutationFn: documentTypesApi.update,
    meta: { errorToast: true },
    onSuccess: invalidate,
  });
  const remove = useMutation({
    mutationFn: documentTypesApi.remove,
    meta: { errorToast: true, successMessage: 'Document type deleted' },
    onSuccess: invalidate,
    onSettled: () => setConfirming(null),
  });

  const categories = useMemo(
    () => [...new Set((types.data ?? []).map((t) => t.category))],
    [types.data],
  );
  const q = search.trim().toLowerCase();
  const rows = (types.data ?? []).filter(
    (t) =>
      !q || t.name.toLowerCase().includes(q) || categoryLabel(t.category).toLowerCase().includes(q),
  );

  if (types.isLoading) return <p className='text-sm text-slate-500'>Loading…</p>;
  if (types.error) return <QueryError error={types.error} />;

  return (
    <div className='space-y-3'>
      <div className='flex flex-wrap items-center gap-3'>
        <input
          type='search'
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder='Search name or category'
          aria-label='Search document types'
          className='w-64 rounded-md border border-slate-300 px-3 py-1.5 text-sm'
        />
        {holds(me, P.CREATE) && (
          <button
            type='button'
            onClick={() => setEditing('new')}
            className='rounded-md bg-brand-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-brand-500'
          >
            Add type
          </button>
        )}
      </div>

      {rows.length === 0 ? (
        <p className='rounded-md border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500'>
          {q ? 'Nothing matches.' : 'No document types yet.'}
        </p>
      ) : (
        <div className='overflow-x-auto rounded-lg border border-slate-200 bg-white'>
          <table className='min-w-full text-sm'>
            <thead className='bg-slate-50 text-left text-xs text-slate-500'>
              <tr>
                <th className='px-3 py-2 font-medium'>Document</th>
                <th className='px-3 py-2 font-medium'>Category</th>
                <th className='px-3 py-2 font-medium'>Given by</th>
                <th className='px-3 py-2 font-medium'>Required</th>
                <th className='px-3 py-2 font-medium'>On file</th>
                <th className='px-3 py-2 font-medium'>Status</th>
                <th className='px-3 py-2' />
              </tr>
            </thead>
            <tbody className='divide-y divide-slate-100'>
              {rows.map((t) => (
                <tr key={t.id}>
                  <td className='px-3 py-2 font-medium text-slate-800'>{t.name}</td>
                  <td className='px-3 py-2 text-slate-600'>{categoryLabel(t.category)}</td>
                  <td className='px-3 py-2 text-slate-600'>
                    {t.issuedBy === 'company' ? 'Company' : 'Employee'}
                  </td>
                  <td className='px-3 py-2 text-slate-600'>{t.isMandatory ? 'Yes' : 'No'}</td>
                  <td className='px-3 py-2 text-slate-600'>{t.documents}</td>
                  <td className='px-3 py-2'>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[11px] ${
                        t.isActive ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {t.isActive ? 'On' : 'Off'}
                    </span>
                  </td>
                  <td className='px-3 py-2'>
                    <div className='flex items-center justify-end gap-3 text-xs'>
                      {holds(me, P.UPDATE) && (
                        <>
                          <button
                            type='button'
                            onClick={() => setEditing(t)}
                            className='font-medium text-brand-600 hover:text-brand-500'
                          >
                            Edit
                          </button>
                          <button
                            type='button'
                            disabled={toggle.isPending}
                            onClick={() => toggle.mutate({ id: t.id, isActive: !t.isActive })}
                            className='text-slate-600 hover:text-slate-800 disabled:opacity-50'
                          >
                            {t.isActive ? 'Turn off' : 'Turn on'}
                          </button>
                        </>
                      )}
                      {holds(me, P.DELETE) &&
                        t.documents === 0 &&
                        (confirming === t.id ? (
                          <>
                            <button
                              type='button'
                              disabled={remove.isPending}
                              onClick={() => remove.mutate(t.id)}
                              className='font-medium text-red-600 hover:text-red-700 disabled:opacity-50'
                            >
                              Yes, delete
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
                            onClick={() => setConfirming(t.id)}
                            className='text-slate-500 hover:text-red-600'
                          >
                            Delete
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

      {editing && (
        <DocumentTypeModal
          type={editing === 'new' ? null : editing}
          categories={categories}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
};

export default DocumentTypesPanel;
