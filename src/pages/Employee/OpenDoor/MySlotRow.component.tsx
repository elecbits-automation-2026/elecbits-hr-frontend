import type { OpenDoorSlotType } from '@typeDefs/services/api/openDoor.api.service.type';
import type { MySlotRowProps } from '@typeDefs/pages/Employee/OpenDoor/OpenDoor.page.type';
import BookingChip from '@pages/Employee/OpenDoor/BookingChip.component';
import SlotTypeChip from '@pages/Employee/OpenDoor/SlotTypeChip.component';
import { SecondaryButton } from '@components/Common/Buttons/Buttons.component';
import SelectField from '@components/Common/Form/SelectField.component';
import * as openDoorApi from '@services/api/openDoor.api.service';
import {
  fmtDay,
  SLOT_TYPE_CLASS,
  SLOT_TYPE_LABEL,
  started,
} from '@constants/Employee/openDoor.constants';

/** One of a publisher's own slots: change its kind, cancel it, mark each booking afterwards. */
const MySlotRow = ({ slot: s, slotTypes, busy, run }: MySlotRowProps) => {
  const live = s.bookings.filter((b) => b.status !== 'cancelled');
  return (
    <li
      className={`rounded-lg border p-3 ${
        s.cancelled ? 'border-slate-100 bg-slate-50 opacity-60' : 'border-slate-200'
      }`}
    >
      <div className='flex flex-wrap items-center gap-2'>
        <span className='text-sm font-medium text-slate-800'>
          {fmtDay(s.date)} · {s.startTime}–{s.endTime}
        </span>
        {s.cancelled || slotTypes.length === 0 ? (
          <SlotTypeChip type={s.slotType} />
        ) : (
          <SelectField
            aria-label='Kind of slot'
            value={s.slotType}
            disabled={busy}
            onChange={(e) =>
              run(
                () =>
                  openDoorApi.updateSlot(s.id, {
                    slotType: e.target.value as OpenDoorSlotType,
                  }),
                'Slot updated',
              )
            }
            selectClassName={`w-auto rounded-full border-0 px-2 py-0.5 text-xs ${SLOT_TYPE_CLASS[s.slotType]}`}
          >
            {/* An HR open-door slot stays selectable for its owner even if they lost HR access. */}
            {[...new Set([s.slotType, ...slotTypes])].map((t) => (
              <option key={t} value={t}>
                {SLOT_TYPE_LABEL[t]}
              </option>
            ))}
          </SelectField>
        )}
        <span className='text-xs text-slate-500'>
          {s.booked}/{s.capacity} booked
        </span>
        {s.cancelled ? (
          <span className='ml-auto text-xs text-slate-500'>Cancelled</span>
        ) : (
          !started(s) && (
            <SecondaryButton
              disabled={busy}
              onClick={() =>
                run(
                  () => openDoorApi.cancelSlot(s.id),
                  'Slot cancelled, anyone booked has been told',
                )
              }
              className='ml-auto px-3 py-1.5'
            >
              Cancel slot
            </SecondaryButton>
          )
        )}
      </div>
      {live.length > 0 && (
        <ul className='mt-2 space-y-1'>
          {live.map((b) => (
            <li
              key={b.id}
              className='flex flex-wrap items-center gap-2 rounded-md bg-slate-50 px-2 py-1.5 text-sm'
            >
              <span className='text-slate-700'>{b.employee.name}</span>
              <BookingChip status={b.status} />
              {b.status === 'booked' && started(s) && !s.cancelled && (
                <span className='ml-auto flex gap-1'>
                  <SecondaryButton
                    disabled={busy}
                    onClick={() => run(() => openDoorApi.mark(b.id, 'done'), 'Marked as met')}
                    className='px-3 py-1.5'
                  >
                    Met
                  </SecondaryButton>
                  <SecondaryButton
                    disabled={busy}
                    onClick={() =>
                      run(() => openDoorApi.mark(b.id, 'no_show'), 'Marked as no-show')
                    }
                    className='px-3 py-1.5'
                  >
                    No-show
                  </SecondaryButton>
                </span>
              )}
              {b.topic && <p className='w-full text-xs text-slate-500'>Topic: {b.topic}</p>}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
};

export default MySlotRow;
