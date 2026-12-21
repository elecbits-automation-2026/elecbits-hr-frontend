import { useState } from 'react';

import type { SlotRowProps } from '@typeDefs/pages/Employee/OpenDoor/OpenDoor.page.type';
import BookingChip from '@pages/Employee/OpenDoor/BookingChip.component';
import SlotTypeChip from '@pages/Employee/OpenDoor/SlotTypeChip.component';
import { PrimaryButton, SecondaryButton } from '@components/Common/Buttons/Buttons.component';
import TextareaField from '@components/Common/Form/TextareaField.component';
import { fmtDay, OPEN_DOOR_INPUT_CLASS } from '@constants/Employee/openDoor.constants';
import { useBookSlot } from '@hooks/Employee/OpenDoor/mutation/useBookSlot.hook';
import { apiErrorMessage } from '@utils/apiError';

/** Book a seat on someone's slot, with an optional private topic. */
const SlotRow = ({ slot }: SlotRowProps) => {
  const [open, setOpen] = useState(false);
  const [topic, setTopic] = useState('');
  const { bookSlot, isBookingSlot, bookSlotError } = useBookSlot(slot.id, slot.owner.name);
  const book = () =>
    bookSlot(topic.trim() || undefined, {
      onSuccess: () => {
        setOpen(false);
        setTopic('');
      },
    });
  const full = slot.booked >= slot.capacity;
  return (
    <li className='rounded-lg border border-slate-200 p-3'>
      <div className='flex flex-wrap items-center gap-2'>
        <span className='text-sm font-medium text-slate-800'>
          {fmtDay(slot.date)} · {slot.startTime}–{slot.endTime}
        </span>
        <SlotTypeChip type={slot.slotType} />
        <span className='text-xs text-slate-500'>
          {slot.booked}/{slot.capacity} booked
        </span>
        <span className='ml-auto'>
          {slot.myBookingId ? (
            <BookingChip status='booked' />
          ) : full ? (
            <SecondaryButton disabled className='px-3 py-1.5'>
              Full
            </SecondaryButton>
          ) : (
            <PrimaryButton onClick={() => setOpen(!open)} className='px-3 py-1.5'>
              Book
            </PrimaryButton>
          )}
        </span>
      </div>
      {slot.note && <p className='mt-1 text-xs text-slate-500'>{slot.note}</p>}
      {open && (
        <div className='mt-2 space-y-2'>
          <TextareaField
            aria-label='Topic'
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            rows={2}
            maxLength={500}
            placeholder={`What would you like to talk about? Optional, only ${slot.owner.name} sees it.`}
            textareaClassName={OPEN_DOOR_INPUT_CLASS}
          />
          {bookSlotError && (
            <p className='text-sm text-red-600'>{apiErrorMessage(bookSlotError)}</p>
          )}
          <div className='flex justify-end gap-2'>
            <SecondaryButton onClick={() => setOpen(false)} className='px-3 py-1.5'>
              Back
            </SecondaryButton>
            <PrimaryButton
              loading={isBookingSlot}
              loadingLabel='Booking…'
              onClick={book}
              className='px-3 py-1.5'
            >
              Confirm
            </PrimaryButton>
          </div>
        </div>
      )}
    </li>
  );
};

export default SlotRow;
