import SheetCard from '@components/Employee/MyTeam/SheetCard.component';
import { usePersonNotes } from '@hooks/Employee/MyTeam/query/usePersonNotes.hook';
import { apiErrorMessage } from '@utils/apiError';

/** The sheet's notes history: the last eight notes sent to this person. */
const PersonSheetNotes = ({ employeeId, name }: { employeeId: string; name: string }) => {
  const { notes, notesError } = usePersonNotes(employeeId);
  return (
    <SheetCard title='Notes history'>
      {notesError ? (
        <p className='text-sm text-slate-500'>{apiErrorMessage(notesError)}</p>
      ) : (notes?.length ?? 0) === 0 ? (
        <p className='text-sm text-slate-500'>No notes sent to {name} yet.</p>
      ) : (
        <ul className='space-y-2'>
          {notes!.slice(0, 8).map((n) => (
            <li key={n.id} className='text-sm'>
              <span
                className={`mr-2 rounded-full px-2 py-0.5 text-xs font-semibold uppercase ${
                  n.type === 'appreciation'
                    ? 'bg-green-50 text-green-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                {n.type}
              </span>
              <span className='text-xs text-slate-500'>
                {n.createdAt.slice(0, 10)} · from {n.author.name}
              </span>
              {n.body ? (
                <p className='mt-0.5 text-slate-700'>{n.body}</p>
              ) : (
                <p className='mt-0.5 text-xs italic text-slate-500'>
                  Between {n.author.name} and {name}.
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </SheetCard>
  );
};

export default PersonSheetNotes;
