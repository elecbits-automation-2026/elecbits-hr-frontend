import { useState } from 'react';

import type { LeaveStatus } from '@typeDefs/services/api/leaves.api.service.type';
import LeaveQueueTable from '@components/Common/Leaves/LeaveQueueTable.component';
import SelectField from '@components/Common/Form/SelectField.component';
import { TableSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import { useDecideLeave } from '@hooks/Hrbp/Leaves/mutation/useDecideLeave.hook';
import { useHrLeaves } from '@hooks/Hrbp/Leaves/query/useHrLeaves.hook';
import { apiErrorMessage } from '@utils/apiError';

const FILTERS: Array<{ label: string; value: LeaveStatus | '' }> = [
  { label: 'All', value: '' },
  { label: 'Pending', value: 'pending' },
  { label: 'Partially approved', value: 'partially_approved' },
  { label: 'Approved', value: 'approved' },
  { label: 'Declined', value: 'declined' },
  { label: 'Cancelled', value: 'cancelled' },
];

/** The HR half of the dual approval, org-wide queue behind hrbp.leaves. */
const LeavesPage = () => {
  const [status, setStatus] = useState<LeaveStatus | ''>('');

  const { leaves, isLoadingLeaves, leavesError } = useHrLeaves(status);
  const { decideLeave, isDecidingLeave, decideLeaveError } = useDecideLeave();

  return (
    <div className='w-full space-y-4'>
      <div className='flex items-center justify-between'>
        <h1 className='text-2xl font-semibold text-slate-800'>Leaves</h1>
        <SelectField
          aria-label='Status'
          value={status}
          onChange={(e) => setStatus(e.target.value as LeaveStatus | '')}
        >
          {FILTERS.map((f) => (
            <option key={f.label} value={f.value}>
              {f.label}
            </option>
          ))}
        </SelectField>
      </div>
      <div className='rounded-xl border border-slate-200 bg-white p-5'>
        {isLoadingLeaves && <TableSkeleton label='Loading leaves' />}
        {leavesError && <p className='text-sm text-red-600'>{apiErrorMessage(leavesError)}</p>}
        {decideLeaveError && (
          <p className='text-sm text-red-600'>{apiErrorMessage(decideLeaveError)}</p>
        )}
        {leaves && (
          <LeaveQueueTable
            leaves={leaves}
            slot='hr'
            deciding={isDecidingLeave}
            onDecide={(id, decision, reason) => decideLeave({ id, input: { decision, reason } })}
          />
        )}
      </div>
    </div>
  );
};

export default LeavesPage;
