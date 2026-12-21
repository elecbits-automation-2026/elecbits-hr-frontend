import { LinkButton } from '@components/Common/Buttons/Buttons.component';
import { TableSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import QueryError from '@components/Common/Utilities/QueryError.component';
import { MY_DOCUMENT_STATUS } from '@constants/Common/employeeDocuments.constants';
import { useOpenMyDocument } from '@hooks/Employee/EmployeeDocuments/mutation/useOpenMyDocument.hook';
import { useMyDocuments } from '@hooks/Employee/EmployeeDocuments/query/useMyDocuments.hook';

/** The signed-in person's own documents, read-only (My profile). HR adds and checks them. */
const MyDocuments = () => {
  const { myDocuments, isLoadingMyDocuments, myDocumentsError } = useMyDocuments();
  const { openMyDocument, isOpeningMyDocument } = useOpenMyDocument();

  if (isLoadingMyDocuments) return <TableSkeleton columns={4} label='Loading your documents' />;
  if (myDocumentsError) return <QueryError error={myDocumentsError} compact />;
  if (!myDocuments?.length) return <p className='text-sm text-slate-500'>No documents yet.</p>;

  const rows = [...myDocuments].sort((a, b) =>
    a.documentType.name.localeCompare(b.documentType.name),
  );
  return (
    <div className='overflow-x-auto'>
      <table className='w-full text-left text-sm'>
        <thead>
          <tr className='border-b border-slate-200 text-xs text-slate-500'>
            <th className='py-2 pr-3 font-medium'>Document</th>
            <th className='py-2 pr-3 font-medium'>Year</th>
            <th className='py-2 pr-3 font-medium'>Status</th>
            <th className='py-2'>
              <span className='sr-only'>Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((d) => (
            <tr key={d.id} className='border-b border-slate-100 last:border-b-0'>
              <td className='py-2 pr-3 text-slate-800'>{d.documentType.name}</td>
              <td className='py-2 pr-3 text-slate-600'>{d.financialYear ?? '-'}</td>
              <td className='py-2 pr-3'>
                <span
                  className={`rounded px-1.5 py-0.5 text-[11px] ${MY_DOCUMENT_STATUS[d.status].tone}`}
                >
                  {MY_DOCUMENT_STATUS[d.status].label}
                </span>
                {d.remarks && <p className='mt-1 text-xs text-slate-500'>{d.remarks}</p>}
              </td>
              <td className='py-2 text-right'>
                <LinkButton
                  aria-label={`Open ${d.documentType.name}`}
                  disabled={isOpeningMyDocument}
                  onClick={() => openMyDocument(d.id)}
                  className='text-xs'
                >
                  Open
                </LinkButton>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default MyDocuments;
