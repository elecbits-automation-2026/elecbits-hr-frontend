import type { WorkUpdate } from '@typeDefs/services/api/performance.api.service.type';
import SheetCard from '@components/Employee/MyTeam/SheetCard.component';
import { scoreTone, shortDate } from '@components/Employee/MyTeam/personSheet';

/** The sheet's last work updates (the newest five). */
const PersonSheetUpdates = ({ updates }: { updates: WorkUpdate[] }) => (
  <SheetCard title='Last work updates'>
    {updates.length === 0 ? (
      <p className='text-sm text-slate-500'>
        Nothing on the sheet in two weeks, either they haven&apos;t started writing, or nobody told
        them the sheet exists. Both are worth five minutes.
      </p>
    ) : (
      <ul className='space-y-3'>
        {updates.map((u) => (
          <li key={u.id} className='border-l-2 border-slate-200 pl-3'>
            <div className='flex items-center gap-2'>
              <span className='font-mono text-xs text-slate-500'>{shortDate(u.date)}</span>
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
            <p className='mt-0.5 line-clamp-2 text-sm text-slate-600'>{u.note}</p>
          </li>
        ))}
      </ul>
    )}
  </SheetCard>
);

export default PersonSheetUpdates;
