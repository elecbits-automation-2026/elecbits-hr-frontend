import { IconButton, SecondaryButton } from '@components/Common/Buttons/Buttons.component';
import ModalShell from '@components/Common/Utilities/ModalShell.component';
import { scoreTone } from '@components/Employee/Performance/performance.helpers';
import type { UpdateDayModalProps } from '@typeDefs/components/Employee/Performance/Performance.component.type';

/** One day from the team grid: whose, and their entry. A click on the backdrop closes it. */
const UpdateDayModal = ({ person, update, onClose, onReact }: UpdateDayModalProps) => (
  <div
    role='presentation'
    className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4'
    onClick={(e) => e.target === e.currentTarget && onClose()}
  >
    <ModalShell
      onClose={onClose}
      className='max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-lg'
    >
      <div className='flex items-start justify-between gap-3'>
        <div>
          <h2 className='text-lg font-semibold text-slate-800'>{person.name}</h2>
          <p className='text-xs text-slate-500'>
            {new Date(`${update.date}T00:00:00`).toLocaleDateString([], {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
            {update.lateStatus && ' · filled in late'}
          </p>
        </div>
        <IconButton
          onClick={onClose}
          aria-label='Close'
          className='h-auto w-auto hover:bg-transparent hover:text-slate-600'
        >
          ✕
        </IconButton>
      </div>
      {update.score !== null && (
        <span
          className={`mt-3 inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${scoreTone(update.score)}`}
        >
          Score {update.score}
        </span>
      )}
      <p className='mt-3 whitespace-pre-wrap text-sm text-slate-700'>{update.note}</p>
      {update.feedback && (
        <p className='mt-3 rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-600'>
          {update.feedback}
        </p>
      )}
      {(update.kpiHits?.length ?? 0) > 0 && (
        <p className='mt-2 text-xs text-slate-500'>Touches: {update.kpiHits!.join(', ')}</p>
      )}
      <div className='mt-4 flex justify-end'>
        <SecondaryButton size='sm' onClick={onReact} className='py-1.5 text-brand-600'>
          React to this
        </SecondaryButton>
      </div>
    </ModalShell>
  </div>
);

export default UpdateDayModal;
