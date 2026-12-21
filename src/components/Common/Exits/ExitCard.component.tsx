import { useState } from 'react';

import type { ExitCardProps } from '@typeDefs/components/Common/Exits/ExitCard.component.type';
import { PrimaryButton, SecondaryButton } from '@components/Common/Buttons/Buttons.component';
import ExitAcceptForm from '@components/Common/Exits/ExitAcceptForm.component';
import {
  EXIT_BUTTON_CLASS,
  EXIT_CHIP_CLASS,
  EXIT_INPUT_CLASS,
} from '@components/Common/Exits/ExitCard.data';
import ExitClearanceRow from '@components/Common/Exits/ExitClearanceRow.component';
import ExitFact from '@components/Common/Exits/ExitFact.component';
import ExitFnfBlock from '@components/Common/Exits/ExitFnfBlock.component';
import TextareaField from '@components/Common/Form/TextareaField.component';
import ExitSection from '@components/Common/Exits/ExitSection.component';
import {
  EXIT_STATUS_CLASS,
  EXIT_STATUS_LABELS,
  INTERVIEW_TEXT,
  longDay,
} from '@constants/Common/exits.constants';
import { useExitAction } from '@hooks/Common/Exits/mutation/useExitAction.hook';
import { useExitDocument } from '@hooks/Common/Exits/mutation/useExitDocument.hook';
import { useWithdrawExit } from '@hooks/Common/Exits/mutation/useWithdrawExit.hook';
import * as exitsApi from '@services/api/exits.api.service';
import { apiErrorMessage } from '@utils/apiError';

/**
 * One exit, for whoever is looking: the leaver, their manager, HR, OPS or
 * payroll. What each may do comes from the server (`exit.can`).
 */
const ExitCard = ({ exit, onChanged, showPerson = true }: ExitCardProps) => {
  const [mode, setMode] = useState<null | 'acknowledge' | 'cancel'>(null);
  const [text, setText] = useState('');
  const { runExitAction, isRunningExitAction, exitActionError } = useExitAction((e) => {
    setMode(null);
    setText('');
    onChanged(e);
  });
  const { withdrawExit, isWithdrawingExit, withdrawExitError } = useWithdrawExit(exit.id, {
    onSuccess: () => onChanged(),
  });
  const { downloadExitDocument, exitDocumentError } = useExitDocument(exit.id);
  const closed = exit.status === 'withdrawn' || exit.status === 'cancelled';

  return (
    <div className='space-y-5'>
      <div className='space-y-1'>
        {showPerson && (
          <p className='text-lg font-semibold text-slate-800'>
            {exit.employee.name}{' '}
            <span className='font-mono text-xs font-normal text-slate-500'>
              {exit.employee.employeeCode}
            </span>
          </p>
        )}
        <div className='flex flex-wrap items-center gap-2'>
          <span className={`${EXIT_CHIP_CLASS} ${EXIT_STATUS_CLASS[exit.status]}`}>
            {EXIT_STATUS_LABELS[exit.status]}
          </span>
          <span className='text-sm text-slate-600'>
            {exit.kind === 'resignation' ? 'Resignation' : 'Termination'}
            {exit.employee.designation ? ` · ${exit.employee.designation}` : ''}
            {exit.rm ? ` · reports to ${exit.rm.name}` : ''}
          </span>
        </div>
      </div>

      <div className='grid gap-3 rounded-lg border border-slate-200 p-4 sm:grid-cols-3'>
        <ExitFact label='Notice from' value={longDay(exit.noticeStartOn)} />
        <ExitFact label='Notice period' value={`${exit.noticeDays} days`} />
        <ExitFact
          label={exit.status === 'submitted' ? 'Proposed last day' : 'Last working day'}
          value={longDay(exit.status === 'submitted' ? exit.proposedLastDay : exit.lastWorkingDay)}
        />
        <ExitFact label='Notice served' value={`${exit.servedDays} days`} />
        <ExitFact
          label='Short by'
          value={
            exit.shortfallDays === 0
              ? '-'
              : `${exit.shortfallDays} days${
                  exit.terminationMode === 'pay_in_lieu'
                    ? ' · paid in lieu'
                    : exit.shortfallAction === 'recover'
                      ? ' · recovered on Basic'
                      : exit.shortfallAction === 'waive'
                        ? ` · waived${exit.shortfallReason ? ` (${exit.shortfallReason})` : ''}`
                        : ''
                }`
          }
        />
        <ExitFact label='Started by' value={exit.initiatedBy.name} />
      </div>

      <ExitSection title={exit.kind === 'resignation' ? 'Reason' : 'Reason for termination'}>
        <p className='whitespace-pre-wrap text-sm text-slate-600'>{exit.reason}</p>
      </ExitSection>

      {exit.handoverPlan && (
        <ExitSection title='Handover plan'>
          <p className='whitespace-pre-wrap text-sm text-slate-600'>{exit.handoverPlan}</p>
          <p className='text-xs text-slate-500'>
            {exit.acknowledgedBy?.name} ·{' '}
            {exit.acknowledgedAt ? new Date(exit.acknowledgedAt).toLocaleString('en-IN') : ''}
          </p>
        </ExitSection>
      )}

      {closed && (
        <p className='rounded-lg bg-slate-50 p-3 text-sm text-slate-600'>
          {exit.status === 'withdrawn' ? 'Withdrawn' : 'Cancelled'} by {exit.closedBy?.name}
          {exit.closeReason ? `, ${exit.closeReason}` : ''}
        </p>
      )}

      {/* Actions the server allows this viewer */}
      {(exit.can.withdraw || exit.can.acknowledge || exit.can.cancel) && !mode && (
        <div className='flex flex-wrap gap-2'>
          {exit.can.acknowledge && (
            <PrimaryButton onClick={() => setMode('acknowledge')} className={EXIT_BUTTON_CLASS}>
              Acknowledge + handover plan
            </PrimaryButton>
          )}
          {exit.can.withdraw && (
            <SecondaryButton
              loading={isWithdrawingExit}
              onClick={() => withdrawExit()}
              className={EXIT_BUTTON_CLASS}
            >
              Withdraw my resignation
            </SecondaryButton>
          )}
          {exit.can.cancel && (
            <SecondaryButton onClick={() => setMode('cancel')} className={EXIT_BUTTON_CLASS}>
              Cancel this exit
            </SecondaryButton>
          )}
        </div>
      )}
      {withdrawExitError && (
        <p className='text-sm text-red-600'>{apiErrorMessage(withdrawExitError)}</p>
      )}
      {mode && (
        <div className='space-y-2 rounded-lg bg-slate-50 p-3'>
          <TextareaField
            aria-label='Comment'
            rows={mode === 'acknowledge' ? 4 : 2}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={
              mode === 'acknowledge'
                ? 'Who takes over what, by when (open work, documents, access, customers)'
                : 'Why the exit is cancelled'
            }
            textareaClassName={EXIT_INPUT_CLASS}
          />
          {exitActionError && (
            <p className='text-sm text-red-600'>{apiErrorMessage(exitActionError)}</p>
          )}
          <div className='flex justify-end gap-2'>
            <SecondaryButton onClick={() => setMode(null)} className={EXIT_BUTTON_CLASS}>
              Back
            </SecondaryButton>
            <PrimaryButton
              loading={isRunningExitAction}
              disabled={text.trim().length < (mode === 'acknowledge' ? 10 : 3)}
              onClick={() =>
                runExitAction(() =>
                  mode === 'acknowledge'
                    ? exitsApi.acknowledge(exit.id, text.trim())
                    : exitsApi.cancel(exit.id, text.trim()),
                )
              }
              className={EXIT_BUTTON_CLASS}
            >
              {mode === 'acknowledge' ? 'Acknowledge' : 'Cancel exit'}
            </PrimaryButton>
          </div>
        </div>
      )}
      {exit.can.accept && <ExitAcceptForm exit={exit} onChanged={onChanged} />}

      {!closed && (
        <ExitSection title='Clearances'>
          <ul className='space-y-2'>
            {(['hr', 'manager', 'ops', 'payroll'] as const).map((k) => (
              <ExitClearanceRow key={k} exit={exit} kind={k} onChanged={onChanged} />
            ))}
          </ul>
        </ExitSection>
      )}

      {exit.holdings && (exit.holdings.assets.length > 0 || exit.holdings.passes.length > 0) && (
        <ExitSection title='Still to give back'>
          <ul className='space-y-1 text-sm text-slate-700'>
            {exit.holdings.assets.map((a) => (
              <li key={a.id}>
                <span className='font-mono text-xs text-slate-500'>{a.assetCode}</span> {a.name}
                {a.loanDueOn ? ` · lent until ${longDay(a.loanDueOn)}` : ''}
              </li>
            ))}
            {exit.holdings.passes.map((p) => (
              <li key={p.id}>
                <span className='font-mono text-xs text-slate-500'>{p.assetCode}</span> {p.name} ·
                out on a gate pass until {longDay(p.returnOn)}
              </li>
            ))}
          </ul>
        </ExitSection>
      )}

      {exit.interview && (
        <ExitSection title='Exit interview'>
          <dl className='space-y-2 text-sm'>
            {(Object.keys(INTERVIEW_TEXT) as Array<keyof typeof INTERVIEW_TEXT>).map((k) => {
              const v = exit.interview![k];
              if (v === undefined || v === '') return null;
              return (
                <div key={k}>
                  <dt className='text-xs text-slate-500'>{INTERVIEW_TEXT[k]}</dt>
                  <dd className='whitespace-pre-wrap text-slate-700'>
                    {typeof v === 'boolean' ? (v ? 'Yes' : 'No') : String(v)}
                  </dd>
                </div>
              );
            })}
          </dl>
        </ExitSection>
      )}

      {exit.fnf && (
        <ExitSection title='Full & final'>
          <ExitFnfBlock exit={exit} onChanged={() => onChanged()} />
        </ExitSection>
      )}

      {exit.can.documents && (
        <ExitSection title='Documents'>
          <div className='flex flex-wrap gap-2'>
            <SecondaryButton
              onClick={() => downloadExitDocument('relieving')}
              className={EXIT_BUTTON_CLASS}
            >
              Relieving letter (PDF)
            </SecondaryButton>
            <SecondaryButton
              onClick={() => downloadExitDocument('experience')}
              className={EXIT_BUTTON_CLASS}
            >
              Experience letter (PDF)
            </SecondaryButton>
            {exit.fnf && (
              <SecondaryButton
                onClick={() => downloadExitDocument('statement')}
                className={EXIT_BUTTON_CLASS}
              >
                F&F statement (PDF)
              </SecondaryButton>
            )}
          </div>
          {exitDocumentError && (
            <p className='text-sm text-red-600'>{apiErrorMessage(exitDocumentError)}</p>
          )}
        </ExitSection>
      )}
    </div>
  );
};

export default ExitCard;
