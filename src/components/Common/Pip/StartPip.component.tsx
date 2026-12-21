import { useState } from 'react';

import {
  LinkButton,
  PrimaryButton,
  SubtleLinkButton,
} from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import TextareaField from '@components/Common/Form/TextareaField.component';
import { useCreatePip } from '@hooks/Common/Pip/mutation/useCreatePip.hook';
import { apiErrorMessage } from '@utils/apiError';

const inputClass =
  'w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm focus:border-brand-500 focus:outline-none';

/**
 * The RM opens a PIP: why, measurable targets, the support offered, and a
 * start date. It runs 60 days from the start; the employee and HR are told.
 */
const StartPip = ({ employeeId, onDone }: { employeeId: string; onDone: () => void }) => {
  const [reason, setReason] = useState('');
  const [support, setSupport] = useState('');
  const [startOn, setStartOn] = useState(new Date().toLocaleDateString('en-CA'));
  const [targets, setTargets] = useState([{ title: '', measure: '' }]);
  const { createPip, isCreatingPip, createPipError } = useCreatePip({ onSuccess: onDone });
  const filled = targets.filter((t) => t.title.trim().length >= 3 && t.measure.trim().length >= 3);
  const ready =
    reason.trim().length >= 10 && support.trim().length >= 10 && filled.length >= 1 && !!startOn;
  const setTarget = (i: number, key: 'title' | 'measure', v: string) =>
    setTargets(targets.map((t, j) => (j === i ? { ...t, [key]: v } : t)));

  return (
    <div className='space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm'>
      <p className='text-xs text-slate-500'>
        Runs for 60 days from the start date. It starts straight away, the employee and HR get a
        bell. At the end you record passed, one 30-day extension, or not passed.
      </p>
      <TextareaField
        label='Why a PIP'
        rows={3}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
      />
      <div className='space-y-2'>
        <p className='text-xs font-medium text-slate-600'>Targets (measurable)</p>
        {targets.map((t, i) => (
          <div key={i} className='flex flex-wrap gap-2'>
            <InputField
              aria-label='Target'
              value={t.title}
              onChange={(e) => setTarget(i, 'title', e.target.value)}
              placeholder='Target'
              className='min-w-[12rem] flex-1'
              inputClassName={inputClass}
            />
            <InputField
              aria-label='How it is measured'
              value={t.measure}
              onChange={(e) => setTarget(i, 'measure', e.target.value)}
              placeholder='How it is measured'
              className='min-w-[12rem] flex-1'
              inputClassName={inputClass}
            />
            {targets.length > 1 && (
              <SubtleLinkButton
                onClick={() => setTargets(targets.filter((_, j) => j !== i))}
                className='text-xs hover:text-red-600'
              >
                Remove
              </SubtleLinkButton>
            )}
          </div>
        ))}
        {targets.length < 10 && (
          <LinkButton
            onClick={() => setTargets([...targets, { title: '', measure: '' }])}
            className='text-xs text-brand-700 hover:text-brand-700 hover:underline'
          >
            + Add a target
          </LinkButton>
        )}
      </div>
      <TextareaField
        label='Support you will give'
        rows={2}
        value={support}
        onChange={(e) => setSupport(e.target.value)}
      />
      <InputField
        label='Starts on'
        type='date'
        value={startOn}
        onChange={(e) => setStartOn(e.target.value)}
        inputClassName='w-44'
      />
      {createPipError && <p className='text-xs text-red-600'>{apiErrorMessage(createPipError)}</p>}
      <div className='flex gap-2'>
        <PrimaryButton
          size='sm'
          loading={isCreatingPip}
          disabled={!ready}
          onClick={() =>
            createPip({
              employeeId,
              reason: reason.trim(),
              support: support.trim(),
              startOn,
              targets: targets
                .map((t) => ({ title: t.title.trim(), measure: t.measure.trim() }))
                .filter((t) => t.title || t.measure),
            })
          }
          className='py-1.5'
        >
          Start the PIP
        </PrimaryButton>
        <SubtleLinkButton onClick={onDone} className='text-xs hover:text-slate-600'>
          Cancel
        </SubtleLinkButton>
      </div>
    </div>
  );
};

export default StartPip;
