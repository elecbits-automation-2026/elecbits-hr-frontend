import { useState, type FormEvent } from 'react';

import type { OpenDoorSlotType } from '@typeDefs/services/api/openDoor.api.service.type';
import type { NewSlotFormProps } from '@typeDefs/pages/Employee/OpenDoor/OpenDoor.page.type';
import { PrimaryButton } from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import SelectField from '@components/Common/Form/SelectField.component';
import { SLOT_TYPE_LABEL, today } from '@constants/Employee/openDoor.constants';
import { useCreateSlot } from '@hooks/Employee/OpenDoor/mutation/useCreateSlot.hook';
import { apiErrorMessage } from '@utils/apiError';

/** Publishers: offer a slot. */
const NewSlotForm = ({ horizonDays, slotTypes, onDone }: NewSlotFormProps) => {
  const [date, setDate] = useState(today());
  const [startTime, setStartTime] = useState('16:00');
  const [endTime, setEndTime] = useState('16:30');
  const [capacity, setCapacity] = useState('1');
  const [slotType, setSlotType] = useState<OpenDoorSlotType | ''>(slotTypes[0] ?? '');
  const [note, setNote] = useState('');
  const { createSlot, isCreatingSlot, createSlotError } = useCreateSlot();
  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        createSlot(
          {
            date,
            startTime,
            endTime,
            capacity: Number(capacity) || 1,
            ...(slotType ? { slotType } : {}),
            ...(note.trim() ? { note: note.trim() } : {}),
          },
          {
            onSuccess: () => {
              setNote('');
              onDone();
            },
          },
        );
      }}
      className='space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4'
    >
      <div className='grid gap-3 sm:grid-cols-4'>
        <InputField
          label='Date'
          type='date'
          min={today()}
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <InputField
          label='From'
          type='time'
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
        />
        <InputField
          label='To'
          type='time'
          value={endTime}
          onChange={(e) => setEndTime(e.target.value)}
        />
        <InputField
          label='Seats'
          type='number'
          min={1}
          max={20}
          value={capacity}
          onChange={(e) => setCapacity(e.target.value)}
        />
      </div>
      {slotTypes.length > 0 && (
        <SelectField
          label='Kind of slot'
          value={slotType}
          onChange={(e) => setSlotType(e.target.value as OpenDoorSlotType)}
          options={slotTypes.map((t) => ({ value: t, label: SLOT_TYPE_LABEL[t] }))}
        />
      )}
      <InputField
        label='Note (optional, where, how)'
        value={note}
        onChange={(e) => setNote(e.target.value)}
        maxLength={300}
        placeholder='e.g. Meeting room 2, or a Meet link on booking'
      />
      {createSlotError && (
        <p className='text-sm text-red-600'>{apiErrorMessage(createSlotError)}</p>
      )}
      <div className='flex items-center justify-between gap-2'>
        <span className='text-xs text-slate-500'>
          People can book up to {horizonDays} days ahead.
        </span>
        <PrimaryButton
          type='submit'
          disabled={endTime <= startTime}
          loading={isCreatingSlot}
          loadingLabel='Publishing…'
          className='px-3 py-1.5'
        >
          Publish slot
        </PrimaryButton>
      </div>
    </form>
  );
};

export default NewSlotForm;
