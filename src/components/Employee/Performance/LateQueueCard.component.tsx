import { DangerOutlineButton, SuccessButton } from '@components/Common/Buttons/Buttons.component';
import { useDecideLateUpdate } from '@hooks/Employee/Performance/mutation/useDecideLateUpdate.hook';
import type { LateQueueCardProps } from '@typeDefs/components/Employee/Performance/Performance.component.type';
import { apiErrorMessage } from '@utils/apiError';

/** RM: missed updates filled in late, each waiting for approve or decline. */
const LateQueueCard = ({ items }: LateQueueCardProps) => {
  const { decideLateUpdate, isDecidingLateUpdate, decideLateUpdateError } = useDecideLateUpdate();
  return (
    <div className='rounded-xl border border-amber-200 bg-amber-50/50 p-5'>
      <h2 className='text-xs font-semibold uppercase tracking-wide text-amber-700'>
        Missed updates filled in late, your call
      </h2>
      <p className='mt-1 text-xs text-slate-500'>
        Approve to clear the miss; decline and the day stays missed.
      </p>
      {decideLateUpdateError && (
        <p className='mt-2 text-sm text-red-600'>{apiErrorMessage(decideLateUpdateError)}</p>
      )}
      <div className='mt-3 space-y-3'>
        {items.map((l) => (
          <div key={l.update.id} className='rounded-lg border border-slate-200 bg-white p-3'>
            <div className='text-sm'>
              <span className='font-medium text-slate-800'>{l.employee.name}</span>
              <span className='ml-2 font-mono text-xs text-slate-500'>{l.update.date}</span>
            </div>
            <p className='mt-1 text-sm text-slate-600'>{l.update.note}</p>
            <div className='mt-2 flex gap-2'>
              <SuccessButton
                size='sm'
                disabled={isDecidingLateUpdate}
                onClick={() => decideLateUpdate({ id: l.update.id, decision: 'approve' })}
              >
                Approve
              </SuccessButton>
              <DangerOutlineButton
                size='sm'
                disabled={isDecidingLateUpdate}
                onClick={() => decideLateUpdate({ id: l.update.id, decision: 'decline' })}
                className='border-red-200 font-medium text-red-600'
              >
                Decline
              </DangerOutlineButton>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LateQueueCard;
