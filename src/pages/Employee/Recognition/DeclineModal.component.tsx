import type { DeclineModalProps } from '@typeDefs/pages/Employee/Recognition/Recognition.page.type';
import { DangerButton, SecondaryButton } from '@components/Common/Buttons/Buttons.component';
import TextareaField from '@components/Common/Form/TextareaField.component';
import ModalShell from '@components/Common/Utilities/ModalShell.component';

/** HR declines a nomination with a reason the nominator will see. */
const DeclineModal = ({
  nomination,
  reason,
  onReasonChange,
  isDeciding,
  onBack,
  onDecline,
}: DeclineModalProps) => (
  <ModalShell onClose={onBack}>
    <div className='w-full max-w-md rounded-xl bg-white p-6 shadow-lg'>
      <h2 className='text-lg font-semibold text-slate-800'>
        Decline the nomination for {nomination.recipients.map((p) => p.name).join(', ')}?
      </h2>
      <p className='mt-1 text-xs text-slate-500'>The nominator will see this reason.</p>
      <TextareaField
        aria-label='The nominator will see this reason.'
        value={reason}
        onChange={(e) => onReasonChange(e.target.value)}
        rows={3}
        className='mt-3'
      />
      <div className='mt-4 flex justify-end gap-2'>
        <SecondaryButton onClick={onBack}>Back</SecondaryButton>
        <DangerButton
          disabled={reason.trim().length < 3}
          loading={isDeciding}
          loadingLabel='Declining…'
          onClick={() => onDecline(reason.trim())}
        >
          Decline
        </DangerButton>
      </div>
    </div>
  </ModalShell>
);

export default DeclineModal;
