import { useState } from 'react';

import type { ExitAcceptFormProps } from '@typeDefs/components/Common/Exits/ExitCard.component.type';
import { PrimaryButton } from '@components/Common/Buttons/Buttons.component';
import { EXIT_BUTTON_CLASS, EXIT_INPUT_CLASS } from '@components/Common/Exits/ExitCard.data';
import InputField from '@components/Common/Form/InputField.component';
import RadioField from '@components/Common/Form/RadioField.component';
import { daysBetween, isoToday, longDay } from '@constants/Common/exits.constants';
import { useExitAction } from '@hooks/Common/Exits/mutation/useExitAction.hook';
import * as exitsApi from '@services/api/exits.api.service';
import { apiErrorMessage } from '@utils/apiError';

/** HR: fix the last day and decide a short notice. */
const ExitAcceptForm = ({ exit, onChanged }: ExitAcceptFormProps) => {
  const [lastDay, setLastDay] = useState(exit.proposedLastDay);
  const [action, setAction] = useState<'' | 'waive' | 'recover'>('');
  const [reason, setReason] = useState('');
  const { runExitAction, isRunningExitAction, exitActionError } = useExitAction(onChanged);
  const shortfall = Math.max(
    0,
    exit.noticeDays - Math.max(0, daysBetween(exit.noticeStartOn, lastDay)),
  );
  return (
    <div className='space-y-2 rounded-lg bg-slate-50 p-3'>
      <p className='text-sm font-medium text-slate-700'>Accept the resignation</p>
      <InputField
        label='Last working day'
        type='date'
        min={isoToday()}
        value={lastDay}
        onChange={(e) => setLastDay(e.target.value)}
        inputClassName={`${EXIT_INPUT_CLASS} max-w-xs`}
      />
      {shortfall > 0 ? (
        <div className='space-y-2'>
          <p className='text-sm text-amber-800'>
            That's {shortfall} day(s) short of the {exit.noticeDays}-day notice.
          </p>
          <div className='flex gap-4 text-sm text-slate-700'>
            <RadioField
              label='Recover on Basic in the F&F'
              checked={action === 'recover'}
              onChange={() => setAction('recover')}
              className='items-center gap-1.5'
            />
            <RadioField
              label='Waive'
              checked={action === 'waive'}
              onChange={() => setAction('waive')}
              className='items-center gap-1.5'
            />
          </div>
          {action === 'waive' && (
            <InputField
              aria-label='Why it is waived'
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder='Why it is waived'
              inputClassName={EXIT_INPUT_CLASS}
            />
          )}
        </div>
      ) : (
        <p className='text-xs text-slate-500'>The full notice is served.</p>
      )}
      {exitActionError && (
        <p className='text-sm text-red-600'>{apiErrorMessage(exitActionError)}</p>
      )}
      <div className='flex justify-end'>
        <PrimaryButton
          loading={isRunningExitAction}
          disabled={
            !lastDay ||
            (shortfall > 0 && !action) ||
            (action === 'waive' && shortfall > 0 && !reason.trim())
          }
          onClick={() =>
            runExitAction(() =>
              exitsApi.accept(exit.id, {
                lastWorkingDay: lastDay,
                ...(shortfall > 0
                  ? {
                      shortfallAction: action as 'waive',
                      shortfallReason: reason.trim() || undefined,
                    }
                  : {}),
              }),
            )
          }
          className={EXIT_BUTTON_CLASS}
        >
          Accept, last day {longDay(lastDay)}
        </PrimaryButton>
      </div>
    </div>
  );
};

export default ExitAcceptForm;
