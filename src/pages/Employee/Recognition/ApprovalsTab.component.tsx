import type { ApprovalsTabProps } from '@typeDefs/pages/Employee/Recognition/Recognition.page.type';
import CitationCard from '@pages/Employee/Recognition/CitationCard.component';
import { DangerOutlineButton, SuccessButton } from '@components/Common/Buttons/Buttons.component';
import { ListSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import { inr } from '@constants/Employee/recognition.constants';
import { apiErrorMessage } from '@utils/apiError';

/** HR's queue: every nomination waits here for the final approval. */
const ApprovalsTab = ({
  pending,
  isLoading,
  error,
  isDeciding,
  openerFor,
  onApprove,
  onDecline,
}: ApprovalsTabProps) => (
  <>
    {isLoading && <ListSkeleton label='Loading nominations' />}
    {pending && pending.length === 0 && (
      <p className='text-sm text-slate-500'>No nominations waiting for HR.</p>
    )}
    {!!error && <p className='mb-2 text-sm text-red-600'>{apiErrorMessage(error)}</p>}
    <div className='space-y-2'>
      {(pending ?? []).map((r) => (
        <div key={r.id} className='rounded-lg border border-slate-200 p-3'>
          <CitationCard r={r} onName={openerFor(r.employee.id)} />
          <div className='mt-2 flex gap-2'>
            <SuccessButton
              size='sm'
              disabled={isDeciding}
              onClick={() => onApprove(r)}
              className='py-1.5'
            >
              Approve
              {r.recipients.length > 1
                ? ` · team of ${r.recipients.length}`
                : ` · ${inr(r.valueInr)}`}
            </SuccessButton>
            <DangerOutlineButton
              size='sm'
              disabled={isDeciding}
              onClick={() => onDecline(r)}
              className='border-red-200 py-1.5 font-medium text-red-600'
            >
              Decline
            </DangerOutlineButton>
          </div>
        </div>
      ))}
    </div>
  </>
);

export default ApprovalsTab;
