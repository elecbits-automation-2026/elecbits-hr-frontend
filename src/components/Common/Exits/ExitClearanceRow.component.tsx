import { useState } from 'react';

import type { ExitClearanceRowProps } from '@typeDefs/components/Common/Exits/ExitCard.component.type';
import { PrimaryButton, SecondaryButton } from '@components/Common/Buttons/Buttons.component';
import {
  EXIT_BUTTON_CLASS,
  EXIT_CHIP_CLASS,
  EXIT_INPUT_CLASS,
} from '@components/Common/Exits/ExitCard.data';
import InputField from '@components/Common/Form/InputField.component';
import { CLEARANCE_LABELS, isoToday, longDay } from '@constants/Common/exits.constants';
import { useExitAction } from '@hooks/Common/Exits/mutation/useExitAction.hook';
import * as exitsApi from '@services/api/exits.api.service';
import { apiErrorMessage } from '@utils/apiError';

/** One clearance row; the button shows only when the server says you may sign it. */
const ExitClearanceRow = ({ exit, kind, onChanged }: ExitClearanceRowProps) => {
  const c = exit.clearances.find((x) => x.kind === kind)!;
  const [note, setNote] = useState('');
  const [open, setOpen] = useState(false);
  const { runExitAction, isRunningExitAction, exitActionError } = useExitAction((e) => {
    setOpen(false);
    onChanged(e);
  });
  const may = exit.can.clear.includes(kind) && kind !== 'payroll';
  return (
    <li className='space-y-1 rounded-lg border border-slate-200 p-3'>
      <div className='flex flex-wrap items-center gap-2'>
        <span
          className={`${EXIT_CHIP_CLASS} ${c.clearedAt ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-500'}`}
        >
          {c.clearedAt ? '✓ Cleared' : 'Pending'}
        </span>
        <span className='text-sm font-medium text-slate-800'>{CLEARANCE_LABELS[kind].title}</span>
        <span className='text-xs text-slate-500'>{CLEARANCE_LABELS[kind].when}</span>
        {may && !open && (
          <PrimaryButton onClick={() => setOpen(true)} className={`${EXIT_BUTTON_CLASS} ml-auto`}>
            Clear
          </PrimaryButton>
        )}
      </div>
      {c.clearedAt && (
        <p className='text-xs text-slate-500'>
          {c.clearedBy?.name} · {new Date(c.clearedAt).toLocaleString('en-IN')}
          {c.note ? `, ${c.note}` : ''}
        </p>
      )}
      {!c.clearedAt && c.opensOn && c.opensOn > isoToday() && (
        <p className='text-xs text-slate-500'>Opens {longDay(c.opensOn)}</p>
      )}
      {open && (
        <div className='space-y-2 pt-1'>
          <InputField
            aria-label='Note (optional)'
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder='Note (optional)'
            inputClassName={EXIT_INPUT_CLASS}
          />
          {exitActionError && (
            <p className='text-sm text-red-600'>{apiErrorMessage(exitActionError)}</p>
          )}
          <div className='flex justify-end gap-2'>
            <SecondaryButton onClick={() => setOpen(false)} className={EXIT_BUTTON_CLASS}>
              Back
            </SecondaryButton>
            <PrimaryButton
              loading={isRunningExitAction}
              onClick={() =>
                runExitAction(() => exitsApi.clear(exit.id, kind as 'hr', note.trim() || undefined))
              }
              className={EXIT_BUTTON_CLASS}
            >
              Confirm clearance
            </PrimaryButton>
          </div>
        </div>
      )}
    </li>
  );
};

export default ExitClearanceRow;
