import type { MyGoals } from '@typeDefs/services/api/performance.api.service.type';
import { ListSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import SheetCard from '@components/Employee/MyTeam/SheetCard.component';
import { barTone, shortDate } from '@components/Employee/MyTeam/personSheet';
import { apiErrorMessage } from '@utils/apiError';

/** The sheet's goals card: this quarter's goals with their progress bars. */
const PersonSheetGoals = ({
  goals: g,
  isLoading,
  error,
}: {
  goals: MyGoals | undefined;
  isLoading: boolean;
  error: unknown;
}) => (
  <SheetCard
    title={g ? `Goals · ${g.cycle.name}` : 'Goals'}
    right={
      g && g.atRisk > 0 ? (
        <span className='rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700'>
          {g.atRisk} at risk
        </span>
      ) : undefined
    }
  >
    {isLoading && <ListSkeleton rows={3} label='Loading goals' />}
    {error ? <p className='text-sm text-red-600'>{apiErrorMessage(error)}</p> : null}
    {g && g.goals.length === 0 && (
      <p className='text-sm text-slate-500'>
        No goals written for this quarter, a quarter with nothing written can&apos;t be reviewed at
        the end of it. Set them from <b>Goals &amp; updates</b>.
      </p>
    )}
    {g && g.goals.length > 0 && (
      <div className='space-y-2.5'>
        {g.weightTotal !== 100 && (
          <p className='rounded-md bg-amber-50 px-3 py-1.5 text-xs text-amber-700'>
            Weights sum to {g.weightTotal}, not 100.
          </p>
        )}
        {g.goals.map((goal) => (
          <div key={goal.id} className='rounded-lg bg-slate-50 px-3.5 py-2.5'>
            <div className='flex flex-wrap items-baseline justify-between gap-2 text-sm'>
              <span className='font-medium text-slate-700'>{goal.title}</span>
              <span className='font-mono text-xs text-slate-500'>
                w{goal.weight} · due {shortDate(goal.dueOn)}
              </span>
            </div>
            {goal.metric && (
              <p className='mt-0.5 text-xs text-slate-500'>
                {goal.metric}
                {goal.target ? ` → ${goal.target}` : ''}
              </p>
            )}
            <div className='mt-2 flex items-center gap-2'>
              <div className='h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200'>
                <div
                  className={`h-full rounded-full ${barTone(goal.progress)}`}
                  style={{ width: `${goal.progress}%` }}
                />
              </div>
              <span className='w-9 text-right font-mono text-xs font-semibold tabular-nums text-slate-600'>
                {goal.progress}%
              </span>
            </div>
          </div>
        ))}
      </div>
    )}
  </SheetCard>
);

export default PersonSheetGoals;
