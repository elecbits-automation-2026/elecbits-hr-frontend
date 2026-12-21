import { useEffect, useRef, useState } from 'react';
import InputField from '@components/Common/Form/InputField.component';

import {
  DangerButton,
  DangerOutlineButton,
  PrimaryButton,
  SubtleLinkButton,
} from '@components/Common/Buttons/Buttons.component';

/**
 * Approve / Decline pair with an inline optional decline reason, the same
 * interaction as the leave queue, extracted for the attendance queues.
 */
const ApprovalActions = ({
  onApprove,
  onDecline,
  disabled,
}: {
  onApprove: () => void;
  onDecline: (reason?: string) => void;
  disabled: boolean;
}) => {
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState('');
  const reasonRef = useRef<HTMLInputElement>(null);
  // Focus the reason box as soon as it opens.
  useEffect(() => {
    if (declining) reasonRef.current?.focus();
  }, [declining]);

  if (declining) {
    return (
      <div className='flex items-center gap-2'>
        <InputField
          aria-label='Reason (required)'
          ref={reasonRef}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder='Reason (required)'
          className='w-40 space-y-0'
          inputClassName='px-2 py-1 text-xs'
        />
        <DangerButton
          size='sm'
          disabled={disabled || !reason.trim()}
          onClick={() => {
            onDecline(reason.trim());
            setDeclining(false);
            setReason('');
          }}
        >
          Decline
        </DangerButton>
        <SubtleLinkButton
          onClick={() => setDeclining(false)}
          className='text-xs hover:text-slate-600'
        >
          ✕
        </SubtleLinkButton>
      </div>
    );
  }

  return (
    <div className='flex gap-2'>
      <PrimaryButton size='sm' disabled={disabled} onClick={onApprove}>
        Approve
      </PrimaryButton>
      <DangerOutlineButton
        size='sm'
        disabled={disabled}
        onClick={() => setDeclining(true)}
        className='border-red-200 px-2 py-1 font-medium text-red-600'
      >
        Decline
      </DangerOutlineButton>
    </div>
  );
};

export default ApprovalActions;
