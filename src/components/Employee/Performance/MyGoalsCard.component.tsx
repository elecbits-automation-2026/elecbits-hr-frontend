import GoalProgressRow from '@components/Employee/Performance/GoalProgressRow.component';
import { PrimaryButton } from '@components/Common/Buttons/Buttons.component';
import { GOAL_CATEGORY_LABELS } from '@constants/Common/quarter.constants';
import type { MyGoalsCardProps } from '@typeDefs/components/Employee/Performance/Performance.component.type';
import type { GoalCategory } from '@typeDefs/services/api/performance.api.service.type';
import { apiErrorMessage } from '@utils/apiError';

/** Your own goals this quarter: attainment, weights, and one progress slider per goal. */
const MyGoalsCard = ({
  goals: g,
  today,
  selfGoverned,
  onAddMine,
  onCommit,
  progressError,
}: MyGoalsCardProps) => (
  <div className='rounded-xl border border-slate-200 bg-white p-5'>
    <div className='flex flex-wrap items-baseline justify-between gap-2'>
      <h2 className='text-xs font-semibold uppercase tracking-wide text-slate-500'>
        Goals this quarter
      </h2>
      {/* Self-governing (reports to Admin): nobody above sets their goals. */}
      {selfGoverned && (
        <PrimaryButton size='sm' onClick={onAddMine}>
          + Add my goal
        </PrimaryButton>
      )}
      {g.attainment !== null && (
        <span className='text-sm text-slate-600'>
          Attainment <b className='text-slate-800'>{g.attainment}%</b>
          {g.atRisk > 0 && (
            <span className='ml-2 rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700'>
              {g.atRisk} at risk
            </span>
          )}
        </span>
      )}
    </div>

    {g.departmentKpi && (
      <p className='mt-2 text-sm text-slate-600'>
        Your function is measured on: <span className='text-slate-800'>{g.departmentKpi}</span>
      </p>
    )}

    {g.goals.length > 0 && (
      <p className='mt-1 text-xs text-slate-500'>
        {g.goals.length} {g.goals.length === 1 ? 'goal' : 'goals'} · weights total{' '}
        <span className={g.weightTotal === 100 ? 'text-slate-700' : 'text-amber-700'}>
          {g.weightTotal}
        </span>{' '}
        / 100
      </p>
    )}

    {g.goals.length > 0 && (
      <p className='mt-1 text-xs text-slate-500'>
        {(Object.keys(GOAL_CATEGORY_LABELS) as GoalCategory[])
          .map(
            (c) =>
              `${GOAL_CATEGORY_LABELS[c].label} ${g.byCategory[c] === null ? '-' : `${g.byCategory[c]}%`} (${GOAL_CATEGORY_LABELS[c].share}%)`,
          )
          .join(' · ')}
      </p>
    )}

    {g.goals.length > 0 && g.weightTotal !== 100 && (
      <p className='mt-2 rounded-md bg-amber-50 px-3 py-1.5 text-xs text-amber-700'>
        Weights sum to {g.weightTotal}, not 100, attainment still computes, but ask your manager to
        rebalance.
      </p>
    )}

    {g.goals.length === 0 ? (
      <p className='mt-3 text-sm text-slate-500'>
        No goals yet, they are set by your manager (or HR), not by you. Once set, only YOU move the
        progress.
      </p>
    ) : (
      <div className='mt-3 space-y-3'>
        {g.goals.map((goal) => (
          <GoalProgressRow key={goal.id} goal={goal} today={today} onCommit={onCommit} />
        ))}
        {progressError && <p className='text-sm text-red-600'>{apiErrorMessage(progressError)}</p>}
      </div>
    )}
  </div>
);

export default MyGoalsCard;
