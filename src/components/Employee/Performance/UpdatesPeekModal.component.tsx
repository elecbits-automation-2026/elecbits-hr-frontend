import { LinkButton, SecondaryButton } from '@components/Common/Buttons/Buttons.component';
import { ListSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import ModalShell from '@components/Common/Utilities/ModalShell.component';
import { scoreTone } from '@components/Employee/Performance/performance.helpers';
import { useTeamMemberUpdatesPeek } from '@hooks/Employee/Performance/query/useTeamMemberUpdatesPeek.hook';
import type { UpdatesPeekModalProps } from '@typeDefs/components/Employee/Performance/Performance.component.type';
import { apiErrorMessage } from '@utils/apiError';

/**
 * Clicking a name in the team sections peeks at that person's LAST FIVE work updates (30-day
 * window): a quick read, not the full sheet. A click on the backdrop closes it.
 */
const UpdatesPeekModal = ({ person: peek, onClose, onReact }: UpdatesPeekModalProps) => {
  const { peekUpdates, isLoadingPeekUpdates, peekUpdatesError } = useTeamMemberUpdatesPeek(peek.id);
  return (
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
            <h2 className='text-lg font-semibold text-slate-800'>{peek.name}</h2>
            <p className='text-xs text-slate-500'>Last 5 work updates · past 30 days</p>
          </div>
          <SecondaryButton size='sm' onClick={onClose} className='px-2.5 text-sm'>
            Close
          </SecondaryButton>
        </div>

        <div className='mt-4'>
          {isLoadingPeekUpdates && <ListSkeleton rows={5} label='Loading updates' />}
          {peekUpdatesError && (
            <p className='text-sm text-red-600'>{apiErrorMessage(peekUpdatesError)}</p>
          )}
          {peekUpdates && peekUpdates.length === 0 && (
            <p className='text-sm text-slate-500'>
              Nothing on the sheet in 30 days, either they haven&apos;t started writing, or nobody
              told them the sheet exists. Both are worth five minutes.
            </p>
          )}
          {peekUpdates && peekUpdates.length > 0 && (
            <ul className='space-y-3'>
              {peekUpdates.slice(0, 5).map((u) => (
                <li key={u.id} className='border-l-2 border-slate-200 pl-3'>
                  <div className='flex items-center gap-2'>
                    <span className='font-mono text-xs text-slate-500'>{u.date}</span>
                    {u.score !== null ? (
                      <span
                        className={`rounded-full px-1.5 py-px text-xs font-semibold ${scoreTone(u.score)}`}
                      >
                        {u.score}
                      </span>
                    ) : (
                      <span className='rounded-full bg-slate-100 px-1.5 py-px text-xs text-slate-500'>
                        unscored
                      </span>
                    )}
                  </div>
                  <LinkButton
                    onClick={() => onReact(u.date)}
                    className='text-xs hover:text-brand-600 hover:underline'
                  >
                    React
                  </LinkButton>
                  <p className='mt-0.5 text-sm text-slate-600'>{u.note}</p>
                  {u.feedback && <p className='mt-0.5 text-xs text-slate-500'>{u.feedback}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </ModalShell>
    </div>
  );
};

export default UpdatesPeekModal;
