import { useState } from 'react';

import {
  PrimaryButton,
  RowButton,
  SecondaryButton,
} from '@components/Common/Buttons/Buttons.component';
import TextareaField from '@components/Common/Form/TextareaField.component';
import ModalShell from '@components/Common/Utilities/ModalShell.component';
import { useSubmitWorkUpdate } from '@hooks/Employee/Performance/mutation/useSubmitWorkUpdate.hook';
import type { LateUpdateModalProps } from '@typeDefs/components/Employee/Performance/Performance.component.type';
import { apiErrorMessage } from '@utils/apiError';

/**
 * Fill in a MISSED day's update after the fact. It goes to your manager for
 * approval, approved, it clears the miss; declined, the miss stands.
 */
const LateUpdateModal = ({ date, goals, selfGoverned, onClose }: LateUpdateModalProps) => {
  const [note, setNote] = useState('');
  const [tags, setTags] = useState<string[]>([]);

  const { submitWorkUpdate, isSubmittingWorkUpdate, submitWorkUpdateError } = useSubmitWorkUpdate();

  return (
    <ModalShell onClose={onClose}>
      <div className='w-full max-w-md rounded-xl bg-white p-6 shadow-lg'>
        <h2 className='text-lg font-semibold text-slate-800'>Missed update · {date}</h2>
        <p className='mt-1 text-xs text-slate-500'>
          {selfGoverned
            ? 'Saved as written, it clears the miss.'
            : 'Goes to your manager. Approved, it clears the miss; declined, the day stays missed.'}
        </p>
        <TextareaField
          aria-label='What did you actually work on that day?'
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={4}
          placeholder='What did you actually work on that day?'
          className='mt-3'
          textareaClassName='focus:border-brand-500 focus:outline-none'
        />
        {goals.length > 0 && (
          <div className='mt-2 flex flex-wrap gap-1.5'>
            {goals.map((g) => (
              <RowButton
                key={g.id}
                onClick={() =>
                  setTags((t) => (t.includes(g.id) ? t.filter((x) => x !== g.id) : [...t, g.id]))
                }
                className={`rounded-full px-2.5 py-0.5 text-xs ${
                  tags.includes(g.id)
                    ? 'bg-brand-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {g.title}
              </RowButton>
            ))}
          </div>
        )}
        {submitWorkUpdateError && (
          <p className='mt-2 text-sm text-red-600'>{apiErrorMessage(submitWorkUpdateError)}</p>
        )}
        <div className='mt-4 flex justify-end gap-2'>
          <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
          <PrimaryButton
            loading={isSubmittingWorkUpdate}
            loadingLabel='Saving…'
            disabled={note.trim().length < 10}
            onClick={() =>
              submitWorkUpdate(
                { note: note.trim(), date, ...(tags.length ? { goalIds: tags } : {}) },
                { onSuccess: onClose },
              )
            }
          >
            {selfGoverned ? 'Save' : 'Send for approval'}
          </PrimaryButton>
        </div>
      </div>
    </ModalShell>
  );
};

export default LateUpdateModal;
