import { useState } from 'react';

import type { OpenDoorSlot } from '@typeDefs/services/api/openDoor.api.service.type';
import type {
  OpenDoorPageProps,
  RunOpenDoorAction,
} from '@typeDefs/pages/Employee/OpenDoor/OpenDoor.page.type';
import BookingChip from '@pages/Employee/OpenDoor/BookingChip.component';
import MySlotRow from '@pages/Employee/OpenDoor/MySlotRow.component';
import NewSlotForm from '@pages/Employee/OpenDoor/NewSlotForm.component';
import SlotRow from '@pages/Employee/OpenDoor/SlotRow.component';
import SlotTypeChip from '@pages/Employee/OpenDoor/SlotTypeChip.component';
import { SecondaryButton } from '@components/Common/Buttons/Buttons.component';
import { ListSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import * as openDoorApi from '@services/api/openDoor.api.service';
import { fmtDay, ownerLine, started } from '@constants/Employee/openDoor.constants';
import { useOpenDoorAction } from '@hooks/Employee/OpenDoor/mutation/useOpenDoorAction.hook';
import { useOpenDoorMe } from '@hooks/Employee/OpenDoor/query/useOpenDoorMe.hook';
import { useOpenDoorSlots } from '@hooks/Employee/OpenDoor/query/useOpenDoorSlots.hook';
import { apiErrorMessage } from '@utils/apiError';

/**
 * Open door: talk to HR or a department head in a slot they've offered.
 * Bookable slots are grouped by person; your bookings can be cancelled until
 * they start. Publishers also manage their own slots and mark each booking
 * met or no-show afterwards.
 */
/** `embedded` drops the page title when it sits inside the Grievances page. */
const OpenDoorPage = ({ embedded = false }: OpenDoorPageProps) => {
  const { slots, isLoadingSlots, slotsError } = useOpenDoorSlots();
  const { openDoorMe: me } = useOpenDoorMe();
  const [showNew, setShowNew] = useState(false);

  const { runAction, isRunningAction, actionError } = useOpenDoorAction();
  const run: RunOpenDoorAction = (fn, done) => runAction({ fn, done });

  const byOwner = new Map<string, { name: string; title: string; slots: OpenDoorSlot[] }>();
  for (const s of slots ?? []) {
    const e = byOwner.get(s.owner.id) ?? {
      name: s.owner.name,
      title: ownerLine(s.owner),
      slots: [],
    };
    e.slots.push(s);
    byOwner.set(s.owner.id, e);
  }
  const upcoming = (me?.bookings ?? []).filter((b) => b.status === 'booked' && !started(b.slot));
  const past = (me?.bookings ?? []).filter((b) => !upcoming.includes(b));

  return (
    <div className='w-full max-w-3xl space-y-4'>
      <div>
        {!embedded && <h1 className='text-2xl font-semibold text-slate-800'>Open door</h1>}
        <p className='text-sm text-slate-500'>
          Book time with HR or a department head to talk about anything, no case, no form. What you
          write as the topic is seen only by the person you book. Nothing that suits? Use the
          Requests tab to ask for a time.
        </p>
      </div>
      {actionError && <p className='text-sm text-red-600'>{apiErrorMessage(actionError)}</p>}

      <div className='rounded-xl border border-slate-200 bg-white p-5'>
        <h2 className='text-sm font-semibold text-slate-700'>My bookings</h2>
        {upcoming.length === 0 && <p className='mt-2 text-sm text-slate-500'>Nothing booked.</p>}
        <ul className='mt-3 space-y-2'>
          {upcoming.map((b) => (
            <li
              key={b.id}
              className='flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 p-3'
            >
              <span className='text-sm font-medium text-slate-800'>
                {b.slot.owner.name} · {fmtDay(b.slot.date)} · {b.slot.startTime}–{b.slot.endTime}
              </span>
              <SlotTypeChip type={b.slot.slotType} />
              <BookingChip status={b.status} />
              <SecondaryButton
                disabled={isRunningAction}
                onClick={() => run(() => openDoorApi.cancelBooking(b.id), 'Booking cancelled')}
                className='ml-auto px-3 py-1.5'
              >
                Cancel
              </SecondaryButton>
              {ownerLine(b.slot.owner) && (
                <p className='w-full text-xs text-slate-500'>{ownerLine(b.slot.owner)}</p>
              )}
              {b.slot.note && <p className='w-full text-xs text-slate-500'>{b.slot.note}</p>}
              {b.topic && <p className='w-full text-xs text-slate-500'>Topic: {b.topic}</p>}
            </li>
          ))}
        </ul>
        {past.length > 0 && (
          <details className='mt-3'>
            <summary className='cursor-pointer text-xs text-slate-500'>
              Earlier ({past.length})
            </summary>
            <ul className='mt-2 space-y-1'>
              {past.map((b) => (
                <li key={b.id} className='flex items-center gap-2 text-sm text-slate-600'>
                  {b.slot.owner.name} · {fmtDay(b.slot.date)} {b.slot.startTime}{' '}
                  <BookingChip status={b.status} />
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>

      <div className='rounded-xl border border-slate-200 bg-white p-5'>
        <h2 className='text-sm font-semibold text-slate-700'>Available slots</h2>
        {isLoadingSlots && (
          <div className='mt-2'>
            <ListSkeleton label='Loading slots' />
          </div>
        )}
        {slotsError && <p className='mt-2 text-sm text-red-600'>{apiErrorMessage(slotsError)}</p>}
        {slots?.length === 0 && (
          <p className='mt-2 text-sm text-slate-500'>
            No open slots in the next {me?.horizonDays ?? 21} days.
          </p>
        )}
        <div className='mt-3 space-y-4'>
          {[...byOwner.entries()].map(([id, o]) => (
            <div key={id}>
              <h3 className='text-sm font-medium text-slate-700'>
                {o.name}
                {o.title && <span className='font-normal text-slate-500'> · {o.title}</span>}
              </h3>
              <ul className='mt-2 space-y-2'>
                {o.slots.map((s) => (
                  <SlotRow key={s.id} slot={s} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {me?.canPublish && (
        <div className='rounded-xl border border-slate-200 bg-white p-5'>
          <div className='flex items-center justify-between'>
            <h2 className='text-sm font-semibold text-slate-700'>My slots</h2>
            <SecondaryButton onClick={() => setShowNew(!showNew)} className='px-3 py-1.5'>
              {showNew ? 'Close' : 'Offer a slot'}
            </SecondaryButton>
          </div>
          {showNew && (
            <div className='mt-3'>
              <NewSlotForm
                horizonDays={me.horizonDays}
                slotTypes={me.slotTypes}
                onDone={() => setShowNew(false)}
              />
            </div>
          )}
          {me.slots.length === 0 && (
            <p className='mt-2 text-sm text-slate-500'>You haven&rsquo;t offered any slots.</p>
          )}
          <ul className='mt-3 space-y-2'>
            {me.slots.map((s) => (
              <MySlotRow
                key={s.id}
                slot={s}
                slotTypes={me.slotTypes}
                busy={isRunningAction}
                run={run}
              />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default OpenDoorPage;
