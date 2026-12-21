import { useMutation, useQuery } from '@tanstack/react-query';

import type { EmployeeDocument, EmployeeDocumentStatus } from '@app-types/api.types';
import QueryError from '@components/Common/Utilities/QueryError.component';
import {
  EMPLOYEE_DOCUMENTS_QUERY_KEY,
  employeeDocumentsApi,
} from '@services/api/employeeDocuments.api';

const STATUS: Record<EmployeeDocumentStatus, { label: string; tone: string }> = {
  pending: { label: 'Being checked', tone: 'bg-amber-100 text-amber-700' },
  verified: { label: 'Verified', tone: 'bg-green-50 text-green-700' },
  rejected: { label: 'Rejected', tone: 'bg-red-50 text-red-700' },
};

/** The signed-in person's own documents, read-only (My profile). HR adds and checks them. */
const MyDocuments = () => {
  const docs = useQuery({
    queryKey: [...EMPLOYEE_DOCUMENTS_QUERY_KEY, 'me'],
    queryFn: employeeDocumentsApi.listMine,
  });
  const open = useMutation({
    mutationFn: (d: EmployeeDocument) => employeeDocumentsApi.openMine(d.id),
    meta: { errorToast: true },
  });

  if (docs.isLoading) return <p className='text-sm text-slate-500'>Loading…</p>;
  if (docs.error) return <QueryError error={docs.error} compact />;
  if (!docs.data?.length) return <p className='text-sm text-slate-500'>No documents yet.</p>;

  const rows = [...docs.data].sort((a, b) =>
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
            <th className='py-2' />
          </tr>
        </thead>
        <tbody>
          {rows.map((d) => (
            <tr key={d.id} className='border-b border-slate-100 last:border-b-0'>
              <td className='py-2 pr-3 text-slate-800'>{d.documentType.name}</td>
              <td className='py-2 pr-3 text-slate-600'>{d.financialYear ?? '-'}</td>
              <td className='py-2 pr-3'>
                <span className={`rounded px-1.5 py-0.5 text-[11px] ${STATUS[d.status].tone}`}>
                  {STATUS[d.status].label}
                </span>
                {d.remarks && <p className='mt-1 text-xs text-slate-500'>{d.remarks}</p>}
              </td>
              <td className='py-2 text-right'>
                <button
                  type='button'
                  aria-label={`Open ${d.documentType.name}`}
                  disabled={open.isPending}
                  onClick={() => open.mutate(d)}
                  className='text-xs font-medium text-brand-600 hover:text-brand-500 disabled:opacity-50'
                >
                  Open
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default MyDocuments;
