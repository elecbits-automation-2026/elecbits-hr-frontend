import { useState } from 'react';

import type { AnswerRowProps } from '@typeDefs/components/Employee/OpenDoor/AnswerRow.component.type';
import RequestStatusChip from '@components/Employee/OpenDoor/RequestStatusChip.component';
import {
  DangerButton,
  DangerLinkButton,
  PrimaryButton,
  SubtleLinkButton,
} from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import { OPEN_DOOR_INPUT_CLASS, today, when } from '@constants/Employee/openDoor.constants';
import { useDeclineOpenDoorRequest } from '@hooks/Employee/OpenDoor/mutation/useDeclineOpenDoorRequest.hook';
import { useOfferOpenDoorRequest } from '@hooks/Employee/OpenDoor/mutation/useOfferOpenDoorRequest.hook';
import { apiErrorMessage } from '@utils/apiError';

/** The host's answer: offer a time, or decline with a reason. */
const AnswerRow = ({ r }: AnswerRowProps) => {
  const [mode, setMode] = useState<'idle' | 'offer' | 'decline'>('idle');
  const [date, setDate] = useState(r.preferredFrom < today() ? today() : r.preferredFrom);
  const [startTime, setStartTime] = useState('11:00');
  const [endTime, setEndTime] = useState('11:30');
  const [note, setNote] = useState('');
  const [reason, setReason] = useState('');
  const { offerTime, isOfferingTime, offerTimeError } = useOfferOpenDoorRequest(r.id);
  const { declineRequest, isDecliningRequest, declineRequestError } = useDeclineOpenDoorRequest(
    r.id,
  );
  const err = offerTimeError ?? declineRequestError;

  return (
    <li className='rounded-lg border border-slate-200 bg-white p-3'>
      <div className='flex flex-wrap items-baseline justify-between gap-2'>
        <span className='text-sm font-medium text-slate-800'>
          {r.employee.name}
          {r.concern && (
            <span className='ml-2 font-mono text-xs text-slate-500'>{r.concern.code}</span>
          )}
        </span>
        <RequestStatusChip status={r.status} />
      </div>
      <p className='mt-0.5 text-xs text-slate-500'>
        Prefers {r.preferredFrom} → {r.preferredTo}
      </p>
      {r.topic && <p className='mt-1 text-sm text-slate-600'>{r.topic}</p>}
      {r.status === 'offered' && <p className='mt-1 text-xs text-green-700'>{when(r)}</p>}
      {r.status === 'declined' && r.declineReason && (
        <p className='mt-1 text-xs text-red-600'>Declined: {r.declineReason}</p>
      )}
      {err && <p className='mt-1 text-xs text-red-600'>{apiErrorMessage(err)}</p>}

      {r.status === 'requested' && mode === 'idle' && (
        <div className='mt-2 flex gap-3'>
          <PrimaryButton size='sm' onClick={() => setMode('offer')}>
            Offer a time
          </PrimaryButton>
          <DangerLinkButton
            onClick={() => setMode('decline')}
            className='text-xs hover:text-red-600 hover:underline'
          >
            Decline
          </DangerLinkButton>
        </div>
      )}
      {r.status === 'requested' && mode === 'offer' && (
        <div className='mt-2 grid gap-2 sm:grid-cols-4'>
          <InputField
            aria-label='Date'
            type='date'
            min={today()}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            inputClassName={OPEN_DOOR_INPUT_CLASS}
          />
          <InputField
            aria-label='Start time'
            type='time'
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            inputClassName={OPEN_DOOR_INPUT_CLASS}
          />
          <InputField
            aria-label='End time'
            type='time'
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            inputClassName={OPEN_DOOR_INPUT_CLASS}
          />
          <InputField
            aria-label='Where (optional)'
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={300}
            placeholder='Where (optional)'
            inputClassName={OPEN_DOOR_INPUT_CLASS}
          />
          <div className='flex gap-3 sm:col-span-4'>
            <PrimaryButton
              size='sm'
              disabled={!date || endTime <= startTime}
              loading={isOfferingTime}
              loadingLabel='Sending…'
              onClick={() =>
                offerTime({
                  date,
                  startTime,
                  endTime,
                  ...(note.trim() ? { note: note.trim() } : {}),
                })
              }
            >
              Send the time
            </PrimaryButton>
            <SubtleLinkButton
              onClick={() => setMode('idle')}
              className='text-xs hover:text-slate-600'
            >
              Back
            </SubtleLinkButton>
          </div>
        </div>
      )}
      {r.status === 'requested' && mode === 'decline' && (
        <div className='mt-2 flex flex-wrap items-center gap-2'>
          <InputField
            aria-label='Why? (they see this)'
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder='Why? (they see this)'
            className='min-w-[14rem] flex-1'
            inputClassName='px-2 py-1 text-xs focus:border-brand-500 focus:outline-none'
          />
          <DangerButton
            size='sm'
            disabled={isDecliningRequest || reason.trim().length < 3}
            onClick={() => declineRequest(reason.trim())}
          >
            Decline
          </DangerButton>
          <SubtleLinkButton
            onClick={() => setMode('idle')}
            className='text-xs hover:text-slate-600'
          >
            Back
          </SubtleLinkButton>
        </div>
      )}
    </li>
  );
};

export default AnswerRow;
