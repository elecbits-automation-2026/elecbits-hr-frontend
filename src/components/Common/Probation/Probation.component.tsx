import { useState } from 'react';

import type { ProbationReview } from '@typeDefs/services/api/probation.api.service.type';
import {
  DangerButton,
  DangerLinkButton,
  LinkButton,
  SubtleLinkButton,
  SuccessButton,
} from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import SelectField from '@components/Common/Form/SelectField.component';
import TextareaField from '@components/Common/Form/TextareaField.component';
import { useDecideProbation } from '@hooks/Common/Probation/mutation/useDecideProbation.hook';
import { useProbationLetter } from '@hooks/Common/Probation/mutation/useProbationLetter.hook';
import { useRecommendProbation } from '@hooks/Common/Probation/mutation/useRecommendProbation.hook';
import { useMyProbation } from '@hooks/Common/Probation/query/useMyProbation.hook';
import { useProbationReviews } from '@hooks/Common/Probation/query/useProbationReviews.hook';
import { apiErrorMessage } from '@utils/apiError';

const day = (d: string) =>
  new Date(`${d.slice(0, 10)}T00:00:00`).toLocaleDateString([], {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

const STATUS: Record<ProbationReview['status'], { label: string; cls: string }> = {
  pending: { label: 'waiting on the RM', cls: 'bg-amber-50 text-amber-800' },
  recommended: { label: 'waiting on HR', cls: 'bg-blue-50 text-blue-700' },
  confirmed: { label: 'confirmed', cls: 'bg-green-50 text-green-700' },
  ended: { label: 'ended', cls: 'bg-red-50 text-red-700' },
};

const inputClass =
  'w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm focus:border-brand-500 focus:outline-none';
const NOTICE_OPTIONS = [
  { value: 'serve', label: 'Serve notice' },
  { value: 'pay_in_lieu', label: 'Pay in lieu' },
] as const;

/** The green buttons: a touch taller than `sm`, the old green shade. */
const btn = 'bg-green-600 py-1.5 hover:bg-green-500 disabled:opacity-40';

/** One review: dates, the RM's recommendation, HR's decision, and the next step. */
const ReviewRow = ({ r }: { r: ProbationReview }) => {
  const [note, setNote] = useState('');
  const [ending, setEnding] = useState(false);
  const [mode, setMode] = useState<'serve' | 'pay_in_lieu'>('serve');
  const [lastDay, setLastDay] = useState('');
  const reset = () => {
    setNote('');
    setEnding(false);
  };
  const { recommendProbation, isRecommendingProbation, recommendProbationError } =
    useRecommendProbation(r.id, { onSuccess: reset });
  const { decideProbation, isDecidingProbation, decideProbationError } = useDecideProbation(r.id, {
    onSuccess: reset,
  });
  const { downloadLetter, isDownloadingLetter, downloadLetterError } = useProbationLetter();
  const recommend = (recommendation: 'confirm' | 'end') =>
    recommendProbation({ recommendation, note: note.trim() });
  const decide = (decision: 'confirm' | 'end') =>
    decideProbation({ decision, note: note.trim(), mode, lastWorkingDay: lastDay });
  const look = STATUS[r.status];
  const noteOk = note.trim().length >= 5;
  const err = recommendProbationError ?? decideProbationError ?? downloadLetterError;

  return (
    <li className='space-y-2 rounded-lg border border-slate-200 bg-white p-3 text-sm'>
      <div className='flex flex-wrap items-center gap-2'>
        <span className='font-medium text-slate-800'>{r.employee.name}</span>
        <span className='text-xs text-slate-500'>
          {r.employee.designation ?? r.employee.employeeCode}
          {r.employee.department ? ` · ${r.employee.department}` : ''}
        </span>
        <span className={`rounded-full px-2 py-0.5 text-xs ${look.cls}`}>{look.label}</span>
        <span className='ml-auto text-xs text-slate-500'>
          Due {day(r.dueOn)}
          {r.status === 'pending' || r.status === 'recommended'
            ? ` · confirms by itself ${day(r.autoConfirmOn)}`
            : ''}
        </span>
      </div>
      {r.recommendation && (
        <p className='text-xs text-slate-600'>
          RM{r.recommendedBy ? ` (${r.recommendedBy.name})` : ''} recommends{' '}
          <b>{r.recommendation === 'confirm' ? 'confirming' : 'ending'}</b>: {r.recommendationNote}
        </p>
      )}
      {r.decidedAt && (
        <p className='text-xs text-slate-600'>
          {r.autoConfirmed
            ? 'Confirmed automatically, nobody decided within 7 days of the date.'
            : `HR${r.decidedBy ? ` (${r.decidedBy.name})` : ''}: ${r.decisionNote ?? ''}`}
          {r.exitId ? ' · a termination exit was started' : ''}
        </p>
      )}
      {err && <p className='text-xs text-red-600'>{apiErrorMessage(err)}</p>}

      {(r.can.recommend || r.can.decide) && (
        <div className='space-y-2'>
          <TextareaField
            aria-label={r.can.decide ? 'Your decision note' : 'Why (HR reads this)'}
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={r.can.decide ? 'Your decision note' : 'Why (HR reads this)'}
            textareaClassName={inputClass}
          />
          {ending && (
            <div className='flex flex-wrap items-end gap-3 text-xs text-slate-600'>
              <SelectField
                label='Notice'
                value={mode}
                onChange={(e) => setMode(e.target.value as 'serve' | 'pay_in_lieu')}
                options={NOTICE_OPTIONS}
              />
              <InputField
                label='Last working day'
                type='date'
                value={lastDay}
                onChange={(e) => setLastDay(e.target.value)}
              />
            </div>
          )}
          <div className='flex flex-wrap gap-2'>
            {r.can.recommend && (
              <>
                <SuccessButton
                  size='sm'
                  disabled={!noteOk || isRecommendingProbation}
                  onClick={() => recommend('confirm')}
                  className={btn}
                >
                  Recommend confirming
                </SuccessButton>
                <DangerButton
                  size='sm'
                  loading={isRecommendingProbation}
                  disabled={!noteOk}
                  onClick={() => recommend('end')}
                  className='py-1.5'
                >
                  Recommend ending
                </DangerButton>
              </>
            )}
            {r.can.decide && !ending && (
              <>
                <SuccessButton
                  size='sm'
                  disabled={!noteOk || isDecidingProbation}
                  onClick={() => decide('confirm')}
                  className={btn}
                >
                  Confirm
                </SuccessButton>
                <DangerLinkButton
                  onClick={() => setEnding(true)}
                  className='text-xs hover:text-red-600 hover:underline'
                >
                  End probation…
                </DangerLinkButton>
              </>
            )}
            {r.can.decide && ending && (
              <>
                <DangerButton
                  size='sm'
                  loading={isDecidingProbation}
                  disabled={!noteOk || !lastDay}
                  onClick={() => decide('end')}
                  className='py-1.5'
                >
                  End and start the exit
                </DangerButton>
                <SubtleLinkButton
                  onClick={() => setEnding(false)}
                  className='text-xs hover:text-slate-600'
                >
                  Back
                </SubtleLinkButton>
              </>
            )}
          </div>
        </div>
      )}
      {r.can.letter && (
        <LinkButton
          disabled={isDownloadingLetter}
          onClick={() => downloadLetter(r.id)}
          className='text-xs text-brand-700 hover:underline'
        >
          Confirmation letter (PDF)
        </LinkButton>
      )}
    </li>
  );
};

/**
 * Reviews the caller can see: on My team (the RM recommends) and on HR →
 * People (HR confirms or ends). Shows the open ones plus the last few closed.
 */
export const ProbationReviews = ({ title, hr = false }: { title: string; hr?: boolean }) => {
  const { probationReviews, probationReviewsError } = useProbationReviews();
  const list = probationReviews ?? [];
  const open = list.filter((r) => r.status === 'pending' || r.status === 'recommended');
  const closed = hr ? list.filter((r) => !open.includes(r)).slice(0, 5) : [];
  if (!probationReviewsError && open.length === 0 && closed.length === 0) return null;
  return (
    <section className='space-y-3 rounded-xl border border-violet-200 bg-violet-50/30 p-4'>
      <div>
        <h2 className='text-sm font-semibold text-slate-700'>{title}</h2>
        <p className='text-xs text-slate-500'>
          Two months, no extension. The RM recommends, HR decides; undecided reviews confirm by
          themselves 7 days after the date.
        </p>
      </div>
      {probationReviewsError && (
        <p className='text-sm text-red-600'>{apiErrorMessage(probationReviewsError)}</p>
      )}
      <ul className='space-y-2'>
        {[...open, ...closed].map((r) => (
          <ReviewRow key={r.id} r={r} />
        ))}
      </ul>
    </section>
  );
};

/** The employee's own probation: when it ends, where it stands, the letter. */
export const MyProbation = () => {
  const { myProbation: r } = useMyProbation();
  const { downloadLetter, isDownloadingLetter, downloadLetterError } = useProbationLetter();
  if (!r) return null;
  return (
    <section className='rounded-xl border border-slate-200 bg-white p-4 text-sm'>
      <h2 className='text-xs font-semibold uppercase tracking-wide text-slate-500'>Probation</h2>
      <p className='mt-1 text-slate-700'>
        {r.status === 'confirmed'
          ? `Confirmed${r.decidedAt ? ` on ${day(r.decidedAt)}` : ''}.`
          : r.status === 'ended'
            ? 'Your probation was ended, see Exit for the next steps.'
            : r.dueOn < new Date().toLocaleDateString('en-CA')
              ? `Your probation ended on ${day(r.dueOn)} and is waiting for review, it confirms by itself on ${day(r.autoConfirmOn)} if nobody decides first.`
              : `Your probation ends on ${day(r.dueOn)}. Your manager and HR review it then.`}
      </p>
      {r.can.letter && (
        <LinkButton
          disabled={isDownloadingLetter}
          onClick={() => downloadLetter(r.id)}
          className='mt-2 text-xs text-brand-700 hover:underline'
        >
          Download the confirmation letter
        </LinkButton>
      )}
      {downloadLetterError && (
        <p className='text-xs text-red-600'>{apiErrorMessage(downloadLetterError)}</p>
      )}
    </section>
  );
};
