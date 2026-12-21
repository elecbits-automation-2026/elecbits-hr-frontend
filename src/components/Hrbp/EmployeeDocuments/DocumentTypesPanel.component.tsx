import { useMemo, useState } from 'react';

import {
  LinkButton,
  PrimaryButton,
  SubtleLinkButton,
} from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import { TableSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import ConfirmDialog from '@components/Common/Utilities/ConfirmDialog.component';
import QueryError from '@components/Common/Utilities/QueryError.component';
import { PERMISSIONS } from '@constants/Common/auth/permissions.generated';
import { useRemoveDocumentType } from '@hooks/Hrbp/EmployeeDocuments/mutation/useRemoveDocumentType.hook';
import { useToggleDocumentType } from '@hooks/Hrbp/EmployeeDocuments/mutation/useToggleDocumentType.hook';
import { useDocumentTypes } from '@hooks/Hrbp/EmployeeDocuments/query/useDocumentTypes.hook';
import type { DocumentTypesPanelProps } from '@typeDefs/components/Hrbp/EmployeeDocuments/DocumentTypesPanel.component.type';
import type { EmployeeDocumentType } from '@typeDefs/services/api/employeeDocuments.api.service.type';
import { apiErrorMessage } from '@utils/apiError';
import { categoryLabel } from '@utils/employeeDocuments';
import { holds } from '@utils/sections';
import DocumentTypeModal from './DocumentTypeModal.component';

const P = PERMISSIONS.EMPLOYEE_DOCUMENT_TYPE;

/** The document type list: add, edit, turn on or off, delete one never used. */
const DocumentTypesPanel = ({ me }: DocumentTypesPanelProps) => {
  const { documentTypes, isLoadingDocumentTypes, documentTypesError } = useDocumentTypes();
  const { toggleDocumentType, isTogglingDocumentType } = useToggleDocumentType();
  const {
    removeDocumentType,
    isRemovingDocumentType,
    removeDocumentTypeError,
    resetRemoveDocumentType,
  } = useRemoveDocumentType();
  const [search, setSearch] = useState('');
  // null: closed; 'new': adding; a type: editing it.
  const [editing, setEditing] = useState<EmployeeDocumentType | 'new' | null>(null);
  const [confirming, setConfirming] = useState<EmployeeDocumentType | null>(null);

  const categories = useMemo(
    () => [...new Set((documentTypes ?? []).map((t) => t.category))],
    [documentTypes],
  );
  const q = search.trim().toLowerCase();
  const rows = (documentTypes ?? []).filter(
    (t) =>
      !q || t.name.toLowerCase().includes(q) || categoryLabel(t.category).toLowerCase().includes(q),
  );

  if (isLoadingDocumentTypes) return <TableSkeleton columns={7} label='Loading document types' />;
  if (documentTypesError) return <QueryError error={documentTypesError} />;

  return (
    <div className='space-y-3'>
      <div className='flex flex-wrap items-center gap-3'>
        <InputField
          type='search'
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder='Search name or category'
          aria-label='Search document types'
          className='w-64'
        />
        {holds(me, P.CREATE) && (
          <PrimaryButton onClick={() => setEditing('new')}>Add type</PrimaryButton>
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
                <th className='px-3 py-2'>
                  <span className='sr-only'>Actions</span>
                </th>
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
                          <LinkButton onClick={() => setEditing(t)} className='text-xs'>
                            Edit
                          </LinkButton>
                          <SubtleLinkButton
                            disabled={isTogglingDocumentType}
                            onClick={() => toggleDocumentType({ id: t.id, isActive: !t.isActive })}
                            className='text-xs'
                          >
                            {t.isActive ? 'Turn off' : 'Turn on'}
                          </SubtleLinkButton>
                        </>
                      )}
                      {holds(me, P.DELETE) && t.documents === 0 && (
                        <SubtleLinkButton
                          onClick={() => {
                            resetRemoveDocumentType();
                            setConfirming(t);
                          }}
                          className='text-xs hover:text-red-600'
                        >
                          Delete
                        </SubtleLinkButton>
                      )}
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
      <ConfirmDialog
        open={confirming !== null}
        onOpenChange={(open) => !open && setConfirming(null)}
        title={`Delete ${confirming?.name ?? 'this document type'}?`}
        description='Nothing is filed under it. This cannot be undone.'
        confirmLabel='Yes, delete'
        pendingLabel='Deleting…'
        tone='danger'
        pending={isRemovingDocumentType}
        error={removeDocumentTypeError ? apiErrorMessage(removeDocumentTypeError) : undefined}
        onConfirm={() =>
          confirming && removeDocumentType(confirming.id, { onSuccess: () => setConfirming(null) })
        }
      />
    </div>
  );
};

export default DocumentTypesPanel;
