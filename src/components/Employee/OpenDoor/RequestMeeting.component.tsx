import { useState } from 'react';

import type { RequestMeetingProps } from '@typeDefs/components/Employee/OpenDoor/RequestMeeting.component.type';
import { PrimaryButton, SecondaryButton } from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import TextareaField from '@components/Common/Form/TextareaField.component';
import { OPEN_DOOR_INPUT_CLASS, plusDays, today } from '@constants/Employee/openDoor.constants';
import { useCreateOpenDoorRequest } from '@hooks/Employee/OpenDoor/mutation/useCreateOpenDoorRequest.hook';
import { apiErrorMessage } from '@utils/apiError';

/**
 * "Request a meeting about this case", for the raiser of a NAMED concern
 * (an anonymous one never gets a meeting; it would name the raiser). Whoever
 * handles the case now offers a time or declines; it shows on the Requests
 * tab and as a line on the case.
 */
const RequestMeeting = ({ concernId, onSent }: RequestMeetingProps) => {
  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState(today());
  const [to, setTo] = useState(plusDays(7));
  const [topic, setTopic] = useState('');
  const { createRequest, isCreatingRequest, createRequestError } = useCreateOpenDoorRequest();
  const send = () =>
    createRequest(
      {
        concernId,
        preferredFrom: from,
        preferredTo: to,
        ...(topic.trim() ? { topic: topic.trim() } : {}),
      },
      {
        onSuccess: () => {
          setOpen(false);
          setTopic('');
          onSent();
        },
      },
    );

  if (!open) {
    return (
      <SecondaryButton onClick={() => setOpen(true)} className='px-3 py-1.5'>
        Request a meeting about this case
      </SecondaryButton>
    );
  }
  return (
    <div className='space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3'>
      <p className='text-xs text-slate-500'>
        Whoever handles your case will offer a time or reply. You&rsquo;ll see it under Concerns
        &amp; open door → Requests.
      </p>
      <div className='grid gap-2 sm:grid-cols-2'>
        <InputField
          label='Any time from'
          type='date'
          min={today()}
          value={from}
          onChange={(e) => setFrom(e.target.value)}
        />
        <InputField
          label='until'
          type='date'
          min={from}
          value={to}
          onChange={(e) => setTo(e.target.value)}
        />
      </div>
      <TextareaField
        aria-label='Topic'
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
        maxLength={500}
        rows={2}
        placeholder='Anything they should know first (optional)'
        textareaClassName={OPEN_DOOR_INPUT_CLASS}
      />
      {createRequestError && (
        <p className='text-sm text-red-600'>{apiErrorMessage(createRequestError)}</p>
      )}
      <div className='flex justify-end gap-2'>
        <SecondaryButton onClick={() => setOpen(false)} className='px-3 py-1.5'>
          Back
        </SecondaryButton>
        <PrimaryButton
          disabled={to < from}
          loading={isCreatingRequest}
          loadingLabel='Sending…'
          onClick={send}
          className='px-3 py-1.5'
        >
          Send request
        </PrimaryButton>
      </div>
    </div>
  );
};

export default RequestMeeting;
