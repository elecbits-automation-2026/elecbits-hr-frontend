import { useState } from 'react';

import type { ReturnPromptProps } from '@typeDefs/pages/Employee/Assets/MyAssets.page.type';
import { PrimaryButton, SecondaryButton } from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import TextareaField from '@components/Common/Form/TextareaField.component';
import { chipClass, fmtDay, inputClass, opsToday } from '@constants/Common/ops.constants';
import { useAnswerReturn } from '@hooks/Employee/Assets/mutation/useAnswerReturn.hook';
import { apiErrorMessage } from '@utils/apiError';

/** Same size as the OPS buttons this screen used. */
const BTN = 'px-3 py-1.5 disabled:opacity-40';

/**
 * "Is it back?" for one lent item or gate pass: back (it returns to its zone
 * and OPS is told) or still out (why, and a new date, OPS is told).
 */
const ReturnPrompt = ({ label, due, overdue, zone, target }: ReturnPromptProps) => {
  const [extending, setExtending] = useState(false);
  const [returnOn, setReturnOn] = useState('');
  const [reason, setReason] = useState('');
  const { answerReturn, isAnsweringReturn, answerReturnError } = useAnswerReturn(target);
  const done = { onSuccess: () => setExtending(false) };
  return (
    <li
      className={`space-y-2 rounded-lg border p-3 ${overdue ? 'border-red-200 bg-red-50/50' : 'border-slate-200'}`}
    >
      <div className='flex flex-wrap items-center gap-2'>
        <span className='text-sm font-medium text-slate-800'>{label}</span>
        <span
          className={`${chipClass} ${overdue ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'}`}
        >
          {overdue ? `Was due ${fmtDay(due)}` : `Due back ${fmtDay(due)}`}
        </span>
      </div>
      {overdue && !extending && <p className='text-sm text-slate-700'>Is it back at {zone}?</p>}
      {!extending ? (
        <div className='flex flex-wrap gap-2'>
          <PrimaryButton
            loading={isAnsweringReturn}
            onClick={() => answerReturn({ what: 'back' }, done)}
            className={BTN}
          >
            It's back at {zone}
          </PrimaryButton>
          <SecondaryButton onClick={() => setExtending(true)} className={BTN}>
            Still out
          </SecondaryButton>
        </div>
      ) : (
        <div className='space-y-2'>
          <InputField
            aria-label='Return on'
            type='date'
            min={opsToday() > due ? opsToday() : due}
            value={returnOn}
            onChange={(e) => setReturnOn(e.target.value)}
            inputClassName={`${inputClass} max-w-xs`}
          />
          <TextareaField
            aria-label='Why is it still out?'
            rows={2}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder='Why is it still out?'
            textareaClassName={inputClass}
          />
          <div className='flex justify-end gap-2'>
            <SecondaryButton onClick={() => setExtending(false)} className={BTN}>
              Back
            </SecondaryButton>
            <PrimaryButton
              disabled={!returnOn || reason.trim().length < 3}
              loading={isAnsweringReturn}
              onClick={() =>
                answerReturn({ what: 'extend', input: { returnOn, reason: reason.trim() } }, done)
              }
              className={BTN}
            >
              Save new date
            </PrimaryButton>
          </div>
        </div>
      )}
      {answerReturnError && (
        <p className='text-sm text-red-600'>{apiErrorMessage(answerReturnError)}</p>
      )}
    </li>
  );
};

export default ReturnPrompt;
