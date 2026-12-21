import LeaveQueueTable from '@components/Common/Leaves/LeaveQueueTable.component';
import { TableSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import { useDecideLeave } from '@hooks/Employee/Leaves/mutation/useDecideLeave.hook';
import { useTeamLeaves } from '@hooks/Employee/Leaves/query/useTeamLeaves.hook';
import { apiErrorMessage } from '@utils/apiError';

/**
 * The RM's half of the dual approval: requests from people who route to the
 * caller as reporting manager or leave approver. The nav item only shows for
 * RMs, but the backend filters by relationship regardless.
 */
const TeamLeavesPage = ({ embedded = false }: { embedded?: boolean }) => {
  const { teamLeaves, isLoadingTeamLeaves, teamLeavesError } = useTeamLeaves();
  const { decideLeave, isDecidingLeave, decideLeaveError } = useDecideLeave();

  return (
    <div className='w-full space-y-4'>
      {/* Inside My team → Leave the tab is the heading. */}
      {!embedded && <h1 className='text-2xl font-semibold text-slate-800'>Team leaves</h1>}
      <div className='rounded-xl border border-slate-200 bg-white p-5'>
        {isLoadingTeamLeaves && <TableSkeleton rows={4} columns={5} label='Loading team leaves' />}
        {teamLeavesError && (
          <p className='text-sm text-red-600'>{apiErrorMessage(teamLeavesError)}</p>
        )}
        {decideLeaveError && (
          <p className='text-sm text-red-600'>{apiErrorMessage(decideLeaveError)}</p>
        )}
        {teamLeaves && (
          <LeaveQueueTable
            leaves={teamLeaves}
            slot='rm'
            deciding={isDecidingLeave}
            onDecide={(id, decision, reason) => decideLeave({ id, input: { decision, reason } })}
          />
        )}
      </div>
    </div>
  );
};

export default TeamLeavesPage;
