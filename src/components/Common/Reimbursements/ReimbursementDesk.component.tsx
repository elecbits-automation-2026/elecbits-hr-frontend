import { useState, type FormEvent } from 'react';

import {
  LinkButton,
  PrimaryButton,
  SecondaryButton,
  SubtleLinkButton,
  TabButton,
} from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import { CardListSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import { useDownloadBankFile } from '@hooks/Common/Reimbursements/mutation/useDownloadBankFile.hook';
import { useMarkClaimsPaid } from '@hooks/Common/Reimbursements/mutation/useMarkClaimsPaid.hook';
import {
  useDeskSheetClaims,
  useDeskToPayClaims,
  useDeskWaitingClaims,
} from '@hooks/Common/Reimbursements/query/useReimbursementDesk.hook';

import type {
  ReimbursementClaim,
  ReimbursementStatus,
} from '@typeDefs/services/api/reimbursements.api.service.type';
import ClaimRow from '@components/Common/Reimbursements/ClaimRow.component';
import { SHEET_VIEWS } from '@constants/Common/reimbursementDesk.constants';
import { inr } from '@constants/Common/reimbursements.constants';
import { apiErrorMessage } from '@utils/apiError';
import { queryKeys } from '@constants/Common/queryKeys.constants';

const today = () => new Date().toLocaleDateString('en-CA');

/** The desk's tabs are round pills in normal weight. */
const tabBtn = 'rounded-full font-normal';

const sum = (claims: ReimbursementClaim[]) => claims.reduce((acc, c) => acc + c.amount, 0);

const INVALIDATE = [queryKeys.reimbursementDesk()];

/**
 * PR's and the Admin account's reimbursement desk (learner, 2026-11-05).
 * "To decide": PR approves claims for Admin; Admin decides at either step and
 * an Admin approval is final. "Sheet": approved claims to pay, download the
 * bank file, pay by transfer, then tick them and mark paid with the date and
 * the bank reference. Claims are not on the payslip.
 */
const ReimbursementDesk = ({ role }: { role: 'pr' | 'admin' }) => {
  const [tab, setTab] = useState<'decide' | 'sheet'>('decide');
  const [sheetView, setSheetView] = useState<keyof typeof SHEET_VIEWS>('toPay');
  const [month, setMonth] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [paidOn, setPaidOn] = useState(today());
  const [reference, setReference] = useState('');

  const decideStatuses: ReimbursementStatus[] =
    role === 'admin' ? ['pending_admin', 'pending_payroll'] : ['pending_payroll'];
  const { waitingClaims, isLoadingWaitingClaims, waitingClaimsError } = useDeskWaitingClaims(
    role,
    decideStatuses,
  );
  const { sheetClaims, isLoadingSheetClaims, sheetClaimsError } = useDeskSheetClaims(
    sheetView,
    month,
    tab === 'sheet',
  );
  // The totals strip always shows what is still to pay, whatever the view.
  const { toPayClaims } = useDeskToPayClaims(month);

  const { downloadBankFile, isDownloadingBankFile, downloadBankFileError } =
    useDownloadBankFile(month);
  const { markClaimsPaid, isMarkingClaimsPaid, markClaimsPaidError, markedPaid } =
    useMarkClaimsPaid();

  const forAdmin = (waitingClaims ?? []).filter((c) => c.status === 'pending_admin');
  const notSeenByPr = (waitingClaims ?? []).filter((c) => c.status === 'pending_payroll');
  const sheetRows = sheetClaims ?? [];
  const selectable = sheetView === 'toPay';
  const pickedTotal = sum(sheetRows.filter((c) => selected.has(c.id)));
  const toggle = (id: string, on: boolean) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  const submitPaid = (e: FormEvent) => {
    e.preventDefault();
    if (selected.size > 0 && reference.trim().length >= 3) {
      markClaimsPaid(
        { claimIds: [...selected], paidOn, reference: reference.trim() },
        {
          onSuccess: () => {
            setSelected(new Set());
            setReference('');
          },
        },
      );
    }
  };

  const list = (claims: ReimbursementClaim[], mode: 'approver' | 'view') => (
    <ul className='space-y-2'>
      {claims.map((c) => (
        <ClaimRow
          key={c.id}
          claim={c}
          mode={mode}
          showPerson
          invalidate={INVALIDATE}
          {...(selectable && tab === 'sheet'
            ? { selected: selected.has(c.id), onSelect: (on: boolean) => toggle(c.id, on) }
            : {})}
        />
      ))}
    </ul>
  );

  return (
    <div className='space-y-3 rounded-xl border border-slate-200 bg-white p-5'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <div className='flex flex-wrap gap-2'>
          <TabButton
            size='sm'
            active={tab === 'decide'}
            onClick={() => setTab('decide')}
            className={tabBtn}
          >
            To decide{waitingClaims ? ` (${waitingClaims.length})` : ''}
          </TabButton>
          <TabButton
            size='sm'
            active={tab === 'sheet'}
            onClick={() => setTab('sheet')}
            className={tabBtn}
          >
            Reimbursement sheet
          </TabButton>
        </div>
        {toPayClaims && (
          <span className='text-xs text-slate-500'>
            To pay: <b className='text-slate-700'>{toPayClaims.length}</b> claims ·{' '}
            <b className='text-slate-700'>{inr(sum(toPayClaims))}</b>
            {month ? ` (approved in ${month})` : ''}
          </span>
        )}
      </div>

      {tab === 'decide' && (
        <>
          <p className='text-xs text-slate-500'>
            {role === 'admin'
              ? 'PR approves first, then you. You can also decide a claim PR hasn’t seen yet, your approval is final. A decline is final too.'
              : 'Approve claims for Admin, or decline them (final, with a reason). Your own claims go to Admin only. Claims are usually approved once a month.'}
          </p>
          {isLoadingWaitingClaims && <CardListSkeleton label='Loading claims' />}
          {waitingClaimsError && (
            <p className='text-sm text-red-600'>{apiErrorMessage(waitingClaimsError)}</p>
          )}
          {waitingClaims?.length === 0 && (
            <p className='text-sm text-slate-500'>Nothing waiting for you.</p>
          )}
          {role === 'admin' ? (
            <>
              {forAdmin.length > 0 && (
                <section className='space-y-2'>
                  <h3 className='text-xs font-semibold uppercase tracking-wide text-slate-500'>
                    Approved by PR, waiting for you ({forAdmin.length} · {inr(sum(forAdmin))})
                  </h3>
                  {list(forAdmin, 'approver')}
                </section>
              )}
              {notSeenByPr.length > 0 && (
                <section className='space-y-2'>
                  <h3 className='text-xs font-semibold uppercase tracking-wide text-slate-500'>
                    Still with PR ({notSeenByPr.length} · {inr(sum(notSeenByPr))})
                  </h3>
                  {list(notSeenByPr, 'approver')}
                </section>
              )}
            </>
          ) : (
            list(waitingClaims ?? [], 'approver')
          )}
        </>
      )}

      {tab === 'sheet' && (
        <>
          <div className='flex flex-wrap items-end gap-3'>
            <div className='flex flex-wrap gap-2'>
              {Object.entries(SHEET_VIEWS).map(([k, v]) => (
                <TabButton
                  key={k}
                  size='sm'
                  active={sheetView === k}
                  onClick={() => {
                    setSheetView(k);
                    setSelected(new Set());
                  }}
                  className={tabBtn}
                >
                  {v.label}
                </TabButton>
              ))}
            </div>
            <InputField
              label='Approved in'
              type='month'
              value={month}
              onChange={(e) => {
                setMonth(e.target.value);
                setSelected(new Set());
              }}
              inputClassName='w-auto px-2 py-1'
            />
            {month && (
              <SubtleLinkButton
                onClick={() => setMonth('')}
                className='text-xs hover:text-slate-500 hover:underline'
              >
                All months
              </SubtleLinkButton>
            )}
            {sheetView === 'toPay' && (
              <SecondaryButton
                disabled={(toPayClaims?.length ?? 0) === 0}
                loading={isDownloadingBankFile}
                loadingLabel='Preparing…'
                onClick={() => downloadBankFile()}
                className='ml-auto text-slate-700'
              >
                Download bank file (.xlsx)
              </SecondaryButton>
            )}
          </div>
          {downloadBankFileError && (
            <p className='text-sm text-red-600'>{apiErrorMessage(downloadBankFileError)}</p>
          )}
          {sheetView === 'toPay' && (
            <p className='text-xs text-slate-500'>
              The bank file has one row per person (name, account, IFSC, total, narration) and a
              second tab with every claim. After the transfer, tick the claims you paid and mark
              them paid with the bank reference.
            </p>
          )}

          {isLoadingSheetClaims && <CardListSkeleton label='Loading claims' />}
          {sheetClaimsError && (
            <p className='text-sm text-red-600'>{apiErrorMessage(sheetClaimsError)}</p>
          )}
          {sheetClaims?.length === 0 && <p className='text-sm text-slate-500'>Nothing here.</p>}
          {sheetRows.length > 0 && (
            <p className='text-xs text-slate-500'>
              {sheetRows.length} claims · {inr(sum(sheetRows))}
              {selectable && (
                <>
                  {' · '}
                  <LinkButton
                    onClick={() =>
                      setSelected(
                        selected.size === sheetRows.length
                          ? new Set()
                          : new Set(sheetRows.map((c) => c.id)),
                      )
                    }
                    className='text-xs hover:text-brand-600 hover:underline'
                  >
                    {selected.size === sheetRows.length ? 'Clear selection' : 'Select all'}
                  </LinkButton>
                </>
              )}
            </p>
          )}
          {list(sheetRows, 'view')}

          {selectable && selected.size > 0 && (
            <form
              onSubmit={submitPaid}
              className='sticky bottom-0 flex flex-wrap items-end gap-3 rounded-lg border border-brand-500 bg-brand-50 p-3'
            >
              <span className='text-sm text-slate-700'>
                Mark <b>{selected.size}</b> claims paid · <b>{inr(pickedTotal)}</b>
              </span>
              <InputField
                label='Paid on'
                type='date'
                max={today()}
                value={paidOn}
                onChange={(e) => setPaidOn(e.target.value)}
                inputClassName='w-auto px-2 py-1'
              />
              <InputField
                label='Bank reference (UTR)'
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                maxLength={100}
                placeholder='e.g. UTR / batch number'
                inputClassName='w-auto px-2 py-1'
              />
              <PrimaryButton
                type='submit'
                disabled={reference.trim().length < 3 || paidOn > today()}
                loading={isMarkingClaimsPaid}
                loadingLabel='Saving…'
                className='py-1.5'
              >
                Mark paid
              </PrimaryButton>
              {markClaimsPaidError && (
                <p className='w-full text-sm text-red-600'>
                  {apiErrorMessage(markClaimsPaidError)}
                </p>
              )}
            </form>
          )}
          {markedPaid && (
            <p className='text-sm text-green-700'>
              Marked {markedPaid.paid} claims paid ({inr(markedPaid.total)}).
            </p>
          )}
        </>
      )}
    </div>
  );
};

export default ReimbursementDesk;
