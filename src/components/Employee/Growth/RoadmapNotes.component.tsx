import { useState } from 'react';

import type { CareerTrackNote } from '@typeDefs/services/api/career.api.service.type';
import { PrimaryButton } from '@components/Common/Buttons/Buttons.component';
import TextareaField from '@components/Common/Form/TextareaField.component';
import { useAddRoadmapNote } from '@hooks/Employee/Growth/mutation/useAddRoadmapNote.hook';
import { apiErrorMessage } from '@utils/apiError';

/**
 * The open roadmap's notes. The RM or HR passes `trackId` to get the composer;
 * the employee reads only (the server refuses their writes either way).
 */
const RoadmapNotes = ({
  notes,
  trackId,
  employeeId,
}: {
  notes: CareerTrackNote[];
  /** Present = the viewer may write (RM-or-HR on someone else's roadmap). */
  trackId?: string;
  employeeId?: string;
}) => {
  const [body, setBody] = useState('');
  const { addNote, isAddingNote, addNoteError } = useAddRoadmapNote(trackId, employeeId);

  return (
    <div className='space-y-2'>
      {notes.length === 0 ? (
        <p className='text-sm text-slate-500'>
          {trackId ? 'No notes yet, what should they work on?' : 'No notes from your manager yet.'}
        </p>
      ) : (
        <ul className='space-y-2'>
          {notes.map((n) => (
            <li key={n.id} className='rounded-lg border border-slate-100 bg-slate-50 p-3'>
              <p className='whitespace-pre-wrap text-sm text-slate-700'>{n.body}</p>
              <p className='mt-1 text-xs text-slate-500'>
                {n.authorName ?? 'Someone'} · {n.createdAt.slice(0, 10)}
              </p>
            </li>
          ))}
        </ul>
      )}
      {trackId && (
        <div>
          <TextareaField
            aria-label='Add a note they will see on their growth page'
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={2}
            maxLength={2000}
            placeholder='Add a note they will see on their growth page…'
            textareaClassName='focus:border-brand-500 focus:outline-none'
          />
          {addNoteError && <p className='text-xs text-red-600'>{apiErrorMessage(addNoteError)}</p>}
          <div className='flex justify-end'>
            <PrimaryButton
              size='sm'
              className='py-1.5'
              disabled={body.trim().length < 2}
              loading={isAddingNote}
              loadingLabel='Adding…'
              onClick={() => addNote(body.trim(), { onSuccess: () => setBody('') })}
            >
              Add note
            </PrimaryButton>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoadmapNotes;
