import type { RunsTableProps } from '@typeDefs/pages/Pr/Payroll/Payroll.page.type';
import { LinkButton } from '@components/Common/Buttons/Buttons.component';
import { TableSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import StatusBadge from '@pages/Pr/Payroll/StatusBadge.component';
import { money } from '@pages/Pr/Payroll/Payroll.data';
import { apiErrorMessage } from '@utils/apiError';

/** Every payroll run, one row each, with Open / Hide for its payslips. */
const RunsTable = ({ runs, isLoading, error, selectedRunId, onToggle }: RunsTableProps) => (
  <div className='rounded-xl border border-slate-200 bg-white p-5'>
    {isLoading && <TableSkeleton columns={5} label='Loading payroll runs' />}
    {!!error && <p className='text-sm text-red-600'>{apiErrorMessage(error)}</p>}
    {runs &&
      (runs.length === 0 ? (
        <p className='text-sm text-slate-500'>No payroll runs yet, generate one above.</p>
      ) : (
        <div className='overflow-x-auto'>
          <table className='w-full text-left text-sm'>
            <thead>
              <tr className='border-b border-slate-200 text-xs text-slate-500'>
                <th className='py-2 pr-3 font-medium'>Month</th>
                <th className='py-2 pr-3 font-medium'>Status</th>
                <th className='py-2 pr-3 font-medium'>Payslips</th>
                <th className='py-2 pr-3 font-medium'>Net total</th>
                <th className='py-2 font-medium'></th>
              </tr>
            </thead>
            <tbody>
              {runs.map((r) => (
                <tr key={r.id} className='border-b border-slate-100'>
                  <td className='py-2 pr-3 font-medium'>{r.month}</td>
                  <td className='py-2 pr-3'>
                    <StatusBadge status={r.status} />
                  </td>
                  <td className='py-2 pr-3'>{r.payslipCount}</td>
                  <td className='py-2 pr-3'>{money(r.netTotal)}</td>
                  <td className='py-2'>
                    <LinkButton onClick={() => onToggle(r.id)} className='text-xs hover:underline'>
                      {r.id === selectedRunId ? 'Hide' : 'Open'}
                    </LinkButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
  </div>
);

export default RunsTable;
