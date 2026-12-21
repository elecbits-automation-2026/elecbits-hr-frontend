import { useState, type FormEvent } from 'react';

import {
  IconButton,
  PrimaryButton,
  SecondaryButton,
} from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import TextareaField from '@components/Common/Form/TextareaField.component';
import ModalShell from '@components/Common/Utilities/ModalShell.component';
import { useRaiseWfh } from '@hooks/Employee/Attendance/mutation/useRaiseWfh.hook';
import { apiErrorMessage } from '@utils/apiError';

/**
 * Request remote work for a date range. A reason is MANDATORY (client visit,
 * WFH, field work…). The RM alone approves; from the moment it is raised the
 * person may punch from outside the office zones, and a decline turns those
 * days absent (learner, 2026-11-05).
 */
const WfhModal = ({ onClose }: { onClose: () => void }) => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  // Remote work is never for days gone by (the server refuses them too).
  const today = new Date().toLocaleDateString('en-CA');

  const { raiseWfh, isRaisingWfh, raiseWfhError } = useRaiseWfh();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    raiseWfh(
      {
        startDate,
        endDate: endDate || startDate,
        reason: reason.trim(),
      },
      { onSuccess: onClose },
    );
  };

  return (
    <ModalShell onClose={onClose}>
      <form
        onSubmit={submit}
        className='max-h-full w-full max-w-md space-y-4 overflow-y-auto rounded-xl bg-white p-6 shadow-lg'
      >
        <div className='flex items-center justify-between'>
          <h2 className='text-lg font-semibold text-slate-800'>Request remote work</h2>
          <IconButton
            onClick={onClose}
            aria-label='Close'
            className='h-auto w-auto hover:bg-transparent hover:text-slate-600'
          >
            ✕
          </IconButton>
        </div>

        <div className='grid grid-cols-2 gap-3'>
          <InputField
            label='From'
            type='date'
            required
            min={today}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <InputField
            label='To'
            type='date'
            min={startDate || today}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
        <TextareaField
          label='Reason (required)'
          required
          minLength={5}
          rows={2}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder='e.g. client visit at Acme Pune, WFH, plumber coming'
          textareaClassName='min-h-16'
          hint='You can clock in and out from anywhere as soon as you send this. Your RM approves it, if they decline, those days count as absent.'
        />

        {raiseWfhError && <p className='text-sm text-red-600'>{apiErrorMessage(raiseWfhError)}</p>}

        <div className='flex justify-end gap-2 pt-2'>
          <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
          <PrimaryButton type='submit' loading={isRaisingWfh} loadingLabel='Submitting…'>
            Submit
          </PrimaryButton>
        </div>
      </form>
    </ModalShell>
  );
};

export default WfhModal;
