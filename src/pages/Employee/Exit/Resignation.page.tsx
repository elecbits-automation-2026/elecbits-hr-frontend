import { useState } from 'react';

import type { ExitInterview, MyExitPage } from '@typeDefs/services/api/exits.api.service.type';
import ExitCard from '@components/Common/Exits/ExitCard.component';
import { INTERVIEW_TEXT, isoToday, longDay } from '@constants/Common/exits.constants';
import { PrimaryButton, RowButton } from '@components/Common/Buttons/Buttons.component';
import CheckboxField from '@components/Common/Form/CheckboxField.component';
import InputField from '@components/Common/Form/InputField.component';
import RadioField from '@components/Common/Form/RadioField.component';
import SelectField from '@components/Common/Form/SelectField.component';
import TextareaField from '@components/Common/Form/TextareaField.component';
import { CardSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import { useResign } from '@hooks/Employee/Exit/mutation/useResign.hook';
import { useSendExitInterview } from '@hooks/Employee/Exit/mutation/useSendExitInterview.hook';
import { useMyExit } from '@hooks/Employee/Exit/query/useMyExit.hook';
import { apiErrorMessage } from '@utils/apiError';

const input =
  'w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none';
const card = 'space-y-4 rounded-xl border border-slate-200 bg-white p-5';

const ResignForm = ({ page }: { page: MyExitPage }) => {
  const [reason, setReason] = useState('');
  const [lastDay, setLastDay] = useState(page.defaultLastDay);
  const [sure, setSure] = useState(false);
  const { resign, isResigning, resignError } = useResign();
  return (
    <div className={card}>
      <h2 className='text-sm font-semibold text-slate-700'>Resign</h2>
      <p className='text-sm text-slate-500'>
        Your notice period is <b>{page.noticeDays} days</b>, so your last working day would be{' '}
        <b>{longDay(page.defaultLastDay)}</b>. You can propose another date; HR fixes the final one,
        and a shorter notice may be recovered from your full & final.
      </p>
      <TextareaField
        label='Why are you leaving?'
        rows={4}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
      />
      <InputField
        label='Proposed last working day'
        type='date'
        min={isoToday()}
        value={lastDay}
        onChange={(e) => setLastDay(e.target.value)}
        inputClassName='max-w-xs'
      />
      <div className='rounded-lg bg-slate-50 p-3 text-xs text-slate-600'>
        During notice only sick leave can be taken (3 or more days in a row need a medical
        certificate), and every earned-leave day is paid out in your full & final instead. You can
        withdraw until HR accepts.
      </div>
      <CheckboxField
        checked={sure}
        onChange={(e) => setSure(e.target.checked)}
        className='items-center'
        label='I want to resign'
      />
      {resignError && <p className='text-sm text-red-600'>{apiErrorMessage(resignError)}</p>}
      <div className='flex justify-end'>
        <PrimaryButton
          disabled={!sure || reason.trim().length < 10}
          loading={isResigning}
          onClick={() =>
            resign({
              reason: reason.trim(),
              ...(lastDay !== page.defaultLastDay ? { lastWorkingDay: lastDay } : {}),
            })
          }
        >
          Submit resignation
        </PrimaryButton>
      </div>
    </div>
  );
};

const Rating = ({ value, onChange }: { value: number; onChange: (n: number) => void }) => (
  <div className='flex gap-1'>
    {[1, 2, 3, 4, 5].map((n) => (
      <RowButton
        key={n}
        onClick={() => onChange(n)}
        className={`h-8 w-8 rounded-md border text-sm ${
          value === n
            ? 'border-brand-600 bg-brand-600 text-white'
            : 'border-slate-300 text-slate-600 hover:bg-slate-50'
        }`}
      >
        {n}
      </RowButton>
    ))}
  </div>
);

const YesNo = ({ value, onChange }: { value: boolean | null; onChange: (v: boolean) => void }) => (
  <div className='flex gap-4 text-sm text-slate-700'>
    {[true, false].map((v) => (
      <RadioField
        key={String(v)}
        checked={value === v}
        onChange={() => onChange(v)}
        className='items-center gap-1.5'
        label={v ? 'Yes' : 'No'}
      />
    ))}
  </div>
);

/** The exit interview, only on the last working day. HR sees it, your manager doesn't. */
const InterviewForm = ({ exitId, reasons }: { exitId: string; reasons: string[] }) => {
  const [a, setA] = useState<{
    reason: string;
    liked: string;
    improve: string;
    managerRating: number;
    roleRating: number;
    recommend: boolean | null;
    wouldReturn: boolean | null;
    newWorkplace: string;
    other: string;
  }>({
    reason: '',
    liked: '',
    improve: '',
    managerRating: 0,
    roleRating: 0,
    recommend: null,
    wouldReturn: null,
    newWorkplace: '',
    other: '',
  });
  const { sendInterview, isSendingInterview, sendInterviewError } = useSendExitInterview(exitId);
  const send = () => {
    const answers: ExitInterview = {
      reason: a.reason,
      liked: a.liked.trim(),
      improve: a.improve.trim(),
      managerRating: a.managerRating,
      roleRating: a.roleRating,
      recommend: a.recommend!,
      wouldReturn: a.wouldReturn!,
      ...(a.newWorkplace.trim() ? { newWorkplace: a.newWorkplace.trim() } : {}),
      ...(a.other.trim() ? { other: a.other.trim() } : {}),
    };
    sendInterview(answers);
  };
  const valid =
    !!a.reason &&
    a.managerRating > 0 &&
    a.roleRating > 0 &&
    a.recommend !== null &&
    a.wouldReturn !== null;
  const q = (k: keyof typeof INTERVIEW_TEXT, body: React.ReactNode) => (
    <div className='space-y-1'>
      <p className='text-sm text-slate-700'>{INTERVIEW_TEXT[k]}</p>
      {body}
    </div>
  );
  return (
    <div className={card}>
      <div>
        <h2 className='text-sm font-semibold text-slate-700'>Exit interview</h2>
        <p className='text-xs text-slate-500'>
          Today is your last working day. Your answers go to HR only, not to your manager.
        </p>
      </div>
      {q(
        'reason',
        <SelectField
          aria-label='Main reason for leaving'
          value={a.reason}
          onChange={(e) => setA({ ...a, reason: e.target.value })}
          selectClassName={input}
          placeholder='Choose…'
          options={reasons.map((r) => ({ value: r, label: r }))}
        />,
      )}
      {q(
        'liked',
        <TextareaField
          aria-label='What did you like'
          rows={2}
          value={a.liked}
          onChange={(e) => setA({ ...a, liked: e.target.value })}
          textareaClassName={input}
        />,
      )}
      {q(
        'improve',
        <TextareaField
          aria-label='What should we improve'
          rows={2}
          value={a.improve}
          onChange={(e) => setA({ ...a, improve: e.target.value })}
          textareaClassName={input}
        />,
      )}
      {q(
        'managerRating',
        <Rating value={a.managerRating} onChange={(n) => setA({ ...a, managerRating: n })} />,
      )}
      {q(
        'roleRating',
        <Rating value={a.roleRating} onChange={(n) => setA({ ...a, roleRating: n })} />,
      )}
      {q('recommend', <YesNo value={a.recommend} onChange={(v) => setA({ ...a, recommend: v })} />)}
      {q(
        'wouldReturn',
        <YesNo value={a.wouldReturn} onChange={(v) => setA({ ...a, wouldReturn: v })} />,
      )}
      {q(
        'newWorkplace',
        <InputField
          aria-label='New workplace'
          value={a.newWorkplace}
          onChange={(e) => setA({ ...a, newWorkplace: e.target.value })}
          inputClassName={input}
        />,
      )}
      {q(
        'other',
        <TextareaField
          aria-label='Anything else'
          rows={2}
          value={a.other}
          onChange={(e) => setA({ ...a, other: e.target.value })}
          textareaClassName={input}
        />,
      )}
      {sendInterviewError && (
        <p className='text-sm text-red-600'>{apiErrorMessage(sendInterviewError)}</p>
      )}
      <div className='flex justify-end'>
        <PrimaryButton disabled={!valid} loading={isSendingInterview} onClick={send}>
          Send to HR
        </PrimaryButton>
      </div>
    </div>
  );
};

/**
 * Resignation: resign (with a reason and a proposed last day), follow the
 * exit, HR's acceptance, the four clearances, fill the exit interview on
 * the last day, and get the letters once the full & final is settled.
 */
const ResignationPage = () => {
  const { myExit: page, isLoadingMyExit, myExitError, refreshMyExit: refresh } = useMyExit();
  const exit = page?.exit ?? null;
  const live = exit && ['submitted', 'accepted', 'relieved', 'settled'].includes(exit.status);

  return (
    <div className='w-full max-w-3xl space-y-4'>
      <div>
        <h1 className='text-2xl font-semibold text-slate-800'>Resignation</h1>
        <p className='text-sm text-slate-500'>
          Your exit, step by step: HR accepts and fixes your last day, then HR, your manager, OPS
          and payroll each clear you. Your full & final is paid with the next monthly payroll.
        </p>
      </div>
      {isLoadingMyExit && <CardSkeleton lines={4} label='Loading your exit' />}
      {myExitError && <p className='text-sm text-red-600'>{apiErrorMessage(myExitError)}</p>}
      {page && !live && (
        <>
          {exit && (
            <p className='rounded-lg bg-slate-50 p-3 text-sm text-slate-600'>
              Your earlier resignation was {exit.status}.
            </p>
          )}
          <ResignForm page={page} />
        </>
      )}
      {page && exit && live && exit.can.interview && (
        <InterviewForm exitId={exit.id} reasons={page.interviewReasons} />
      )}
      {page && exit && live && (
        <div className={card}>
          <ExitCard exit={exit} onChanged={refresh} showPerson={false} />
        </div>
      )}
    </div>
  );
};

export default ResignationPage;
