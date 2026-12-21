import { useMemo, useState } from 'react';

import {
  DangerLinkButton,
  LinkButton,
  PrimaryButton,
  SubtleLinkButton,
} from '@components/Common/Buttons/Buttons.component';
import SelectField from '@components/Common/Form/SelectField.component';
import { TableSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import ConfirmDialog from '@components/Common/Utilities/ConfirmDialog.component';
import QueryError from '@components/Common/Utilities/QueryError.component';
import { PERMISSIONS } from '@constants/Common/auth/permissions.generated';
import { HR_DOCUMENT_STATUS } from '@constants/Common/employeeDocuments.constants';
import { useOpenEmployeeDocument } from '@hooks/Hrbp/EmployeeDocuments/mutation/useOpenEmployeeDocument.hook';
import { useRemoveEmployeeDocument } from '@hooks/Hrbp/EmployeeDocuments/mutation/useRemoveEmployeeDocument.hook';
import { useReviewEmployeeDocument } from '@hooks/Hrbp/EmployeeDocuments/mutation/useReviewEmployeeDocument.hook';
import { useEmployeeDocuments } from '@hooks/Hrbp/EmployeeDocuments/query/useEmployeeDocuments.hook';
import type { DocumentsPanelProps } from '@typeDefs/components/Hrbp/EmployeeDocuments/DocumentsPanel.component.type';
import type {
  EmployeeDocument,
  EmployeeDocumentStatus,
} from '@typeDefs/services/api/employeeDocuments.api.service.type';
import { apiErrorMessage } from '@utils/apiError';
import { categoryLabel } from '@utils/employeeDocuments';
import { holds } from '@utils/sections';
import AddDocumentModal from './AddDocumentModal.component';
import RejectDocumentModal from './RejectDocumentModal.component';

const P = PERMISSIONS.EMPLOYEE_DOCUMENT;

const STATUS_OPTIONS = Object.entries(HR_DOCUMENT_STATUS).map(([value, s]) => ({
  value,
  label: s.label,
}));

/**
 * Documents: open, verify, reject with a reason, remove, add. Everyone's, or only
 * `employee`'s (People). Each button shows when its permission is held.
 */
const DocumentsPanel = ({ me, employee }: DocumentsPanelProps) => {
  const { employeeDocuments, isLoadingEmployeeDocuments, employeeDocumentsError } =
    useEmployeeDocuments(employee?.id);
  const { openEmployeeDocument, isOpeningEmployeeDocument } = useOpenEmployeeDocument();
  const { reviewEmployeeDocument, isReviewingEmployeeDocument } = useReviewEmployeeDocument();
  const {
    removeEmployeeDocument,
    isRemovingEmployeeDocument,
    removeEmployeeDocumentError,
    resetRemoveEmployeeDocument,
  } = useRemoveEmployeeDocument();
  const [person, setPerson] = useState('');
  const [status, setStatus] = useState<EmployeeDocumentStatus | ''>('');
  const [adding, setAdding] = useState(false);
  const [rejecting, setRejecting] = useState<EmployeeDocument | null>(null);
  const [confirming, setConfirming] = useState<EmployeeDocument | null>(null);

  const people = useMemo(
    () =>
      [...new Map((employeeDocuments ?? []).map((d) => [d.employee.id, d.employee])).values()].sort(
        (a, b) => a.name.localeCompare(b.name),
      ),
    [employeeDocuments],
  );
  const rows = (employeeDocuments ?? []).filter(
    (d) => (!person || d.employee.id === person) && (!status || d.status === status),
  );

  // Nobody checks their own documents.
  const canCheck = (d: EmployeeDocument) => holds(me, P.VERIFY) && d.employee.id !== me.id;

  if (isLoadingEmployeeDocuments)
    return <TableSkeleton columns={employee ? 5 : 6} label='Loading documents' />;
  if (employeeDocumentsError) return <QueryError error={employeeDocumentsError} />;

  return (
    <div className='space-y-3'>
      <div className='flex flex-wrap items-center gap-3'>
        {!employee && (
          <SelectField
            aria-label='Show one person'
            value={person}
            onChange={(e) => setPerson(e.target.value)}
            placeholder='Everyone'
            options={people.map((p) => ({ value: p.id, label: p.name }))}
            className='w-56'
          />
        )}
        <SelectField
          aria-label='Show one status'
          value={status}
          onChange={(e) => setStatus(e.target.value as EmployeeDocumentStatus | '')}
          placeholder='Any status'
          options={STATUS_OPTIONS}
          className='w-44'
        />
        {holds(me, P.CREATE) && (
          <PrimaryButton onClick={() => setAdding(true)}>Add document</PrimaryButton>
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
                <th className='px-3 py-2'>
                  <span className='sr-only'>Actions</span>
                </th>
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
                    <span
                      className={`rounded px-1.5 py-0.5 text-[11px] ${HR_DOCUMENT_STATUS[d.status].tone}`}
                    >
                      {HR_DOCUMENT_STATUS[d.status].label}
                    </span>
                    {d.verifiedByName && (
                      <p className='mt-1 text-xs text-slate-500'>by {d.verifiedByName}</p>
                    )}
                    {d.remarks && <p className='mt-1 text-xs text-slate-500'>{d.remarks}</p>}
                  </td>
                  <td className='px-3 py-2 text-slate-600'>{d.uploadedByName ?? '-'}</td>
                  <td className='px-3 py-2'>
                    <div className='flex items-center justify-end gap-3 text-xs'>
                      <LinkButton
                        disabled={isOpeningEmployeeDocument}
                        onClick={() => openEmployeeDocument(d.id)}
                        className='text-xs'
                      >
                        Open
                      </LinkButton>
                      {canCheck(d) && d.status !== 'verified' && (
                        <LinkButton
                          disabled={isReviewingEmployeeDocument}
                          onClick={() => reviewEmployeeDocument({ id: d.id, status: 'verified' })}
                          className='text-xs'
                        >
                          Verify
                        </LinkButton>
                      )}
                      {canCheck(d) && d.status !== 'rejected' && (
                        <DangerLinkButton onClick={() => setRejecting(d)} className='text-xs'>
                          Reject
                        </DangerLinkButton>
                      )}
                      {holds(me, P.DELETE) && (
                        <SubtleLinkButton
                          onClick={() => {
                            resetRemoveEmployeeDocument();
                            setConfirming(d);
                          }}
                          className='text-xs hover:text-red-600'
                        >
                          Remove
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

      {adding && <AddDocumentModal employee={employee} onClose={() => setAdding(false)} />}
      {rejecting && <RejectDocumentModal document={rejecting} onClose={() => setRejecting(null)} />}
      <ConfirmDialog
        open={confirming !== null}
        onOpenChange={(open) => !open && setConfirming(null)}
        title={
          confirming
            ? `Remove ${confirming.documentType.name} from ${confirming.employee.name}?`
            : 'Remove this document?'
        }
        description='The file comes off their record. This cannot be undone.'
        confirmLabel='Yes, remove'
        pendingLabel='Removing…'
        tone='danger'
        pending={isRemovingEmployeeDocument}
        error={
          removeEmployeeDocumentError ? apiErrorMessage(removeEmployeeDocumentError) : undefined
        }
        onConfirm={() =>
          confirming &&
          removeEmployeeDocument(confirming.id, { onSuccess: () => setConfirming(null) })
        }
      />
    </div>
  );
};

export default DocumentsPanel;
