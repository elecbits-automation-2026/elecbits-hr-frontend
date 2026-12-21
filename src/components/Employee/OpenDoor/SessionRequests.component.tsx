import { useState, type FormEvent } from 'react';

import AnswerRow from '@components/Employee/OpenDoor/AnswerRow.component';
import RequestStatusChip from '@components/Employee/OpenDoor/RequestStatusChip.component';
import { PrimaryButton, SubtleLinkButton } from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import SelectField from '@components/Common/Form/SelectField.component';
import TextareaField from '@components/Common/Form/TextareaField.component';
import { ListSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import { plusDays, target, today, when } from '@constants/Employee/openDoor.constants';
import { useCancelOpenDoorRequest } from '@hooks/Employee/OpenDoor/mutation/useCancelOpenDoorRequest.hook';
import { useCreateOpenDoorRequest } from '@hooks/Employee/OpenDoor/mutation/useCreateOpenDoorRequest.hook';
import { useOpenDoorHosts } from '@hooks/Employee/OpenDoor/query/useOpenDoorHosts.hook';
import { useOpenDoorMe } from '@hooks/Employee/OpenDoor/query/useOpenDoorMe.hook';
import { useOpenDoorRequests } from '@hooks/Employee/OpenDoor/query/useOpenDoorRequests.hook';
import { apiErrorMessage } from '@utils/apiError';

/**
 * Session requests (test-pass fix 2026-10-22): when no published open-door
 * slot suits, ask HR or a department head for a time; they offer one (it
 * lands as a booked slot) or decline. Hosts and concern handlers answer the
 * requests addressed to them here too.
 */
const SessionRequests = () => {
  const { requests, isLoadingRequests, requestsError } = useOpenDoorRequests();
  const { hosts } = useOpenDoorHosts();
  const { openDoorMe } = useOpenDoorMe();
  const horizon = openDoorMe?.horizonDays ?? 21;

  const [hostId, setHostId] = useState('');
  const [from, setFrom] = useState(today());
  const [to, setTo] = useState(plusDays(7));
  const [topic, setTopic] = useState('');

  const { createRequest, isCreatingRequest, createRequestError } = useCreateOpenDoorRequest({
    refreshBookings: true,
  });
  const { withdrawRequest, isWithdrawingRequest, withdrawRequestError } =
    useCancelOpenDoorRequest();
  const valid = hostId !== '' && from >= today() && to >= from;

  const incoming = requests?.incoming ?? [];
  const waiting = incoming.filter((r) => r.status === 'requested');
  const answered = incoming.filter((r) => r.status !== 'requested').slice(0, 10);

  return (
    <div className='space-y-4'>
      {incoming.length > 0 && (
        <div className='rounded-xl border border-amber-200 bg-amber-50/40 p-5'>
          <h2 className='text-sm font-semibold text-slate-700'>Asked of you</h2>
          <p className='text-xs text-slate-500'>
            Offer a time (it becomes a booked session) or decline with a reason.
          </p>
          {waiting.length === 0 && (
            <p className='mt-2 text-sm text-slate-500'>Nothing waiting on you.</p>
          )}
          <ul className='mt-3 space-y-2'>
            {[...waiting, ...answered].map((r) => (
              <AnswerRow key={r.id} r={r} />
            ))}
          </ul>
        </div>
      )}

      <form
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          if (valid)
            createRequest(
              {
                hostId,
                preferredFrom: from,
                preferredTo: to,
                ...(topic.trim() ? { topic: topic.trim() } : {}),
              },
              {
                onSuccess: () => {
                  setTopic('');
                  setHostId('');
                },
              },
            );
        }}
        className='space-y-3 rounded-xl border border-slate-200 bg-white p-5'
      >
        <div>
          <h2 className='text-sm font-semibold text-slate-700'>Request a session</h2>
          <p className='text-xs text-slate-500'>
            No open-door slot that works? Ask HR or a department head directly, they reply with a
            time. To talk about one of your concerns, use &ldquo;Request a meeting&rdquo; on the
            case instead.
          </p>
        </div>
        <div className='grid gap-3 sm:grid-cols-3'>
          <SelectField
            label='With'
            value={hostId}
            onChange={(e) => setHostId(e.target.value)}
            placeholder='Choose…'
          >
            {(hosts ?? []).map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
                {h.designation ? ` · ${h.designation}` : ''}
              </option>
            ))}
          </SelectField>
          <InputField
            label='Any time from'
            type='date'
            min={today()}
            max={plusDays(horizon)}
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
          <InputField
            label='until'
            type='date'
            min={from}
            max={plusDays(horizon)}
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </div>
        <TextareaField
          label='What about? (optional, only they see it)'
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          maxLength={500}
          rows={2}
        />
        {createRequestError && (
          <p className='text-sm text-red-600'>{apiErrorMessage(createRequestError)}</p>
        )}
        <div className='flex justify-end'>
          <PrimaryButton
            type='submit'
            disabled={!valid}
            loading={isCreatingRequest}
            loadingLabel='Sending…'
          >
            Send request
          </PrimaryButton>
        </div>
      </form>

      <div className='rounded-xl border border-slate-200 bg-white p-5'>
        <h2 className='text-sm font-semibold text-slate-700'>My requests</h2>
        {isLoadingRequests && (
          <div className='mt-2'>
            <ListSkeleton label='Loading your requests' />
          </div>
        )}
        {requestsError && (
          <p className='mt-2 text-sm text-red-600'>{apiErrorMessage(requestsError)}</p>
        )}
        {requests?.mine.length === 0 && (
          <p className='mt-2 text-sm text-slate-500'>No requests yet.</p>
        )}
        {withdrawRequestError && (
          <p className='mt-2 text-sm text-red-600'>{apiErrorMessage(withdrawRequestError)}</p>
        )}
        <ul className='mt-3 space-y-2'>
          {(requests?.mine ?? []).map((r) => (
            <li key={r.id} className='rounded-lg border border-slate-100 p-3'>
              <div className='flex flex-wrap items-baseline justify-between gap-2'>
                <span className='text-sm text-slate-800'>To {target(r)}</span>
                <RequestStatusChip status={r.status} />
              </div>
              <p className='mt-0.5 text-xs text-slate-500'>
                Asked for {r.preferredFrom} → {r.preferredTo}
              </p>
              {r.status === 'offered' && (
                <p className='mt-1 text-sm font-medium text-green-700'>{when(r)}</p>
              )}
              {r.status === 'declined' && r.declineReason && (
                <p className='mt-1 text-xs text-red-600'>Declined: {r.declineReason}</p>
              )}
              {r.status === 'requested' && (
                <SubtleLinkButton
                  disabled={isWithdrawingRequest}
                  onClick={() => withdrawRequest(r.id)}
                  className='mt-2 text-xs hover:text-slate-500 hover:underline'
                >
                  Withdraw
                </SubtleLinkButton>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default SessionRequests;
