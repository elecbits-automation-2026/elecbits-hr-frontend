import { PrimaryButton, RowButton } from '@components/Common/Buttons/Buttons.component';
import TextareaField from '@components/Common/Form/TextareaField.component';
import {
  localDate,
  scoreTone,
  wordCount,
} from '@components/Employee/Performance/performance.helpers';
import { DAY_MS, STRIP_LOOK } from '@constants/Employee/performance.constants';
import type { DailyUpdateCardProps } from '@typeDefs/components/Employee/Performance/Performance.component.type';
import { apiErrorMessage } from '@utils/apiError';

/**
 * Today's work update: the last-14-days strip (a red day opens the late fill-in), the editor
 * (prefilled with today's note when one exists), goal tags, and the earlier entries.
 */
const DailyUpdateCard = ({
  goals,
  updates,
  today,
  draft,
  onDraft,
  tagged,
  onTags,
  onSubmit,
  isSubmitting,
  submitError,
  onFillLate,
}: DailyUpdateCardProps) => {
  const todays = updates?.updates.find((u) => u.date === today) ?? null;
  const strip = updates?.strip ?? [];
  const lateWindowFloor = localDate(
    new Date(Date.now() - (updates?.lateWindowDays ?? 14) * DAY_MS),
  );
  const goalTitle = new Map(goals.map((x) => [x.id, x.title]));
  const earlier = updates?.updates.filter((u) => u.date !== today) ?? [];

  return (
    <div className='rounded-xl border border-slate-200 bg-white p-5'>
      <div className='flex flex-wrap items-baseline justify-between gap-2'>
        <h2 className='text-xs font-semibold uppercase tracking-wide text-slate-500'>
          Today&apos;s work update
        </h2>
        <span className='text-xs text-slate-500'>
          {updates?.scoringEnabled
            ? 'Scored against your goals after you submit'
            : 'AI scoring is off, updates store unscored'}
        </span>
      </div>

      {/* Last 14 days, leave, holidays and off days never count as a miss. */}
      <div className='mt-3 flex gap-1'>
        {strip.map((d) => {
          const fillable = d.status === 'missed' && d.date >= lateWindowFloor;
          return (
            <RowButton
              key={d.date}
              disabled={!fillable}
              onClick={() => onFillLate(d.date)}
              title={`${d.date}, ${STRIP_LOOK[d.status].label}${
                d.status === 'missed' && !fillable ? ' (too old to fill in)' : ''
              }`}
              className={`h-4 flex-1 rounded-sm disabled:cursor-default disabled:opacity-100 ${STRIP_LOOK[d.status].cls}`}
            />
          );
        })}
      </div>
      {updates && (
        <p
          className={`mt-1 text-xs ${
            updates.missesThisMonth > updates.missAllowance ? 'text-red-600' : 'text-slate-500'
          }`}
        >
          {updates.missesThisMonth} missed this month (allowance {updates.missAllowance}). Click a
          red day to fill it in late.
        </p>
      )}

      <TextareaField
        aria-label='Update'
        value={draft}
        onChange={(e) => {
          onDraft(e.target.value);
          // Grow with the text, up to a cap (then it scrolls).
          e.target.style.height = 'auto';
          e.target.style.height = `${Math.min(e.target.scrollHeight, 360)}px`;
        }}
        rows={4}
        placeholder={
          'What did you ship or move today, and for which goal?\n' +
          'What went wrong, and what did you learn? Mistakes are welcome here, this is the learning vault, and an honest hard day scores well.'
        }
        className='mt-3'
        textareaClassName='resize-none focus:border-brand-500 focus:outline-none'
      />
      <p className='mt-1 text-right text-xs tabular-nums text-slate-500'>
        {wordCount(draft)} {wordCount(draft) === 1 ? 'word' : 'words'}
      </p>
      {goals.length > 0 && (
        <div className='mt-2 flex flex-wrap items-center gap-1.5'>
          <span className='text-xs text-slate-500'>About:</span>
          {goals.map((goal) => (
            <RowButton
              key={goal.id}
              onClick={() =>
                onTags(
                  tagged.includes(goal.id)
                    ? tagged.filter((x) => x !== goal.id)
                    : [...tagged, goal.id],
                )
              }
              className={`rounded-full px-2.5 py-0.5 text-xs ${
                tagged.includes(goal.id)
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {goal.title}
            </RowButton>
          ))}
        </div>
      )}
      <div className='mt-2 flex items-center justify-between gap-3'>
        <p className='text-xs text-slate-500'>
          {todays
            ? 'You already sent today’s update, saving again overwrites it (and rescores it).'
            : 'One entry per day.'}
        </p>
        <PrimaryButton
          loading={isSubmitting}
          loadingLabel='Saving…'
          disabled={draft.trim().length < 10}
          onClick={onSubmit}
        >
          {todays ? 'Update today’s entry' : 'Submit update'}
        </PrimaryButton>
      </div>
      {submitError && <p className='mt-1 text-sm text-red-600'>{apiErrorMessage(submitError)}</p>}

      {todays && (todays.score !== null || todays.feedback) && (
        <div className='mt-3 rounded-md bg-slate-50 px-3 py-2 text-sm'>
          {todays.score !== null && (
            <span
              className={`mr-2 rounded-full px-2 py-0.5 text-xs font-semibold ${scoreTone(todays.score)}`}
            >
              {todays.score}/100
            </span>
          )}
          {todays.feedback && <span className='text-slate-600'>{todays.feedback}</span>}
          {todays.kpiHits && todays.kpiHits.length > 0 && (
            <p className='mt-1 text-xs text-slate-500'>Touches: {todays.kpiHits.join(' · ')}</p>
          )}
        </div>
      )}

      {earlier.length > 0 && (
        <div className='mt-4 space-y-2 border-t border-slate-100 pt-3'>
          {earlier.map((u) => (
            <div key={u.id} className='text-sm'>
              <span className='font-mono text-xs text-slate-500'>{u.date}</span>
              {u.score !== null && (
                <span
                  className={`ml-2 rounded-full px-1.5 py-0.5 text-xs font-semibold ${scoreTone(u.score)}`}
                >
                  {u.score}
                </span>
              )}
              {u.lateStatus && (
                <span className='ml-2 rounded-full bg-amber-50 px-1.5 py-0.5 text-xs text-amber-700'>
                  late · {u.lateStatus}
                </span>
              )}
              <p className='mt-0.5 text-slate-600'>{u.note}</p>
              {u.goalIds && u.goalIds.length > 0 && (
                <p className='text-xs text-slate-500'>
                  About: {u.goalIds.map((id) => goalTitle.get(id) ?? 'a past goal').join(' · ')}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DailyUpdateCard;
