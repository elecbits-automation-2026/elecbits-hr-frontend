import { SecondaryButton } from '@components/Common/Buttons/Buttons.component';
import { ListSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import ModalShell from '@components/Common/Utilities/ModalShell.component';
import ManageGoalRow from '@components/Employee/Performance/ManageGoalRow.component';
import { useTeamMemberGoals } from '@hooks/Employee/Performance/query/useTeamMemberGoals.hook';
import type { ManageGoalsModalProps } from '@typeDefs/components/Employee/Performance/Performance.component.type';
import { apiErrorMessage } from '@utils/apiError';

/**
 * A report's goals for this quarter, editable and deletable by their RM or
 * HR while the quarter is open (the server enforces who and when). Progress
 * stays the owner's, it is shown, never edited here.
 */
const ManageGoalsModal = ({ person, onClose }: ManageGoalsModalProps) => {
  const { memberGoals, isLoadingMemberGoals, memberGoalsError } = useTeamMemberGoals(person.id);

  return (
    <ModalShell onClose={onClose}>
      <div className='max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-lg'>
        <div className='flex items-start justify-between gap-3'>
          <div>
            <h2 className='text-lg font-semibold text-slate-800'>{person.name}&rsquo;s goals</h2>
            {memberGoals && (
              <p className='text-xs text-slate-500'>
                {memberGoals.cycle.name} · weights total {memberGoals.weightTotal}
                {memberGoals.weightTotal !== 100 ? ' (should be 100)' : ''}
              </p>
            )}
          </div>
          <SecondaryButton size='sm' onClick={onClose} className='px-2.5 text-sm'>
            Close
          </SecondaryButton>
        </div>
        {isLoadingMemberGoals && (
          <div className='mt-4'>
            <ListSkeleton rows={3} label='Loading goals' />
          </div>
        )}
        {memberGoalsError && (
          <p className='mt-4 text-sm text-red-600'>{apiErrorMessage(memberGoalsError)}</p>
        )}
        {memberGoals && memberGoals.goals.length === 0 && (
          <p className='mt-4 text-sm text-slate-500'>No goals this quarter yet.</p>
        )}
        <ul className='mt-4 space-y-2'>
          {(memberGoals?.goals ?? []).map((g) => (
            <ManageGoalRow
              key={`${g.id}:${g.title}:${g.weight}:${g.dueOn}:${g.category}`}
              goal={g}
              personId={person.id}
            />
          ))}
        </ul>
      </div>
    </ModalShell>
  );
};

export default ManageGoalsModal;
