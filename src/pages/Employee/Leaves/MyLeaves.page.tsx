import { useState } from 'react';

import type { LeaveBalance, LeaveRequest } from '@typeDefs/services/api/leaves.api.service.type';
import { leaveTypeLabel } from '@constants/Common/leaves/leave.constants';
import LeaveStatusBadge from '@components/Common/Leaves/LeaveStatusBadge.component';
import RaiseLeaveModal from '@components/Employee/Leaves/RaiseLeaveModal.component';
import LeaveCertificate from '@components/Employee/Leaves/LeaveCertificate.component';
import {
  PrimaryButton,
  DangerButton,
  SubtleLinkButton,
} from '@components/Common/Buttons/Buttons.component';
import { TableSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import { useCancelLeave } from '@hooks/Employee/Leaves/mutation/useCancelLeave.hook';
import { useLeaveBalances } from '@hooks/Employee/Leaves/query/useLeaveBalances.hook';
import { useMyLeaves } from '@hooks/Employee/Leaves/query/useMyLeaves.hook';
import { apiErrorMessage } from '@utils/apiError';
import { leaveSlots } from '@utils/approvals';

const LIVE = ['pending', 'partially_approved'];
const todayStr = () => new Date().toLocaleDateString('en-CA');

/** Cancellable while live; an APPROVED leave is revocable until it starts. */
const cancellable = (l: LeaveRequest): { ok: boolean; label: string } => {
  if (LIVE.includes(l.status)) return { ok: true, label: 'Cancel' };
  if (l.status === 'approved' && l.startDate > todayStr()) return { ok: true, label: 'Revoke' };
  return { ok: false, label: '' };
};

const BalanceCard = ({ b }: { b: LeaveBalance }) => (
  <div className='rounded-xl border border-slate-200 bg-white p-4'>
    <div className='text-xs font-medium uppercase tracking-wide text-slate-500'>
      {leaveTypeLabel(b.type)}
    </div>
    <div className='mt-1 text-2xl font-semibold text-slate-800'>
      {b.remaining === null ? '∞' : b.remaining}
      {b.allocated !== null && (
        <span className='ml-1 text-sm font-normal text-slate-500'>
          {/* Menstrual doesn't carry over: the figure is this month's 1 day. */}/{' '}
          {b.type === 'menstrual' ? 1 : b.allocated + b.opening}
        </span>
      )}
    </div>
    <div className='text-xs text-slate-500'>
      {b.allocated === null ? `${b.used} used · no cap` : `${b.used} used`}
      {b.type === 'earned' && b.opening > 0 && ` · ${b.opening} carried over`}
    </div>
    {b.type === 'earned' && (
      <div className='mt-1 text-xs text-slate-500'>
        accrues 1.5/month · balance caps at 30 · max 18 used a year
      </div>
    )}
    {b.type === 'menstrual' && (
      <div className='mt-1 text-xs text-slate-500'>
        1 day this month · unused days don't carry over · confidential
      </div>
    )}
  </div>
);

const dateRange = (l: LeaveRequest) =>
  l.startDate === l.endDate
    ? `${l.startDate}${l.dayPart !== 'full' ? ` (${l.dayPart === 'first_half' ? '1st half' : '2nd half'})` : ''}`
    : `${l.startDate} → ${l.endDate}`;

/**
 * The employee's own leave surface: balances for the year, a raise door, and
 * every request they have made. Approval is dual (RM + HRBP in any order),
 * the Approvals column shows which half is in.
 */
const MyLeavesPage = () => {
  const [showModal, setShowModal] = useState(false);
  // Cancelling/revoking is two-step (user decision): first click arms the
  // confirmation inline, only "Yes" fires the mutation.
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  const { balances } = useLeaveBalances();
  const { myLeaves: leaves, isLoadingMyLeaves, myLeavesError } = useMyLeaves();
  const { cancelLeave, isCancellingLeave, cancelLeaveError } = useCancelLeave();

  /** Cancel / Revoke, armed in two steps (first click asks, "Yes" fires). */
  const renderCancel = (l: LeaveRequest) => {
    const c = cancellable(l);
    if (!c.ok) return null;
    if (confirmingId === l.id) {
      return (
        <span className='flex items-center gap-2 text-xs whitespace-nowrap'>
          <span className='text-slate-600'>{c.label} this leave?</span>
          <DangerButton
            size='sm'
            className='px-2'
            loading={isCancellingLeave}
            onClick={() => cancelLeave(l.id, { onSettled: () => setConfirmingId(null) })}
          >
            Yes
          </DangerButton>
          <SubtleLinkButton
            onClick={() => setConfirmingId(null)}
            className='text-xs text-slate-600'
          >
            Keep it
          </SubtleLinkButton>
        </span>
      );
    }
    return (
      <SubtleLinkButton
        disabled={isCancellingLeave}
        onClick={() => setConfirmingId(l.id)}
        className='px-2 py-1 text-xs text-slate-600 hover:text-red-600'
      >
        {c.label}
      </SubtleLinkButton>
    );
  };

  return (
    <div className='w-full space-y-4'>
      <div className='flex items-center justify-between'>
        <h1 className='text-2xl font-semibold text-slate-800'>Leave</h1>
        <PrimaryButton onClick={() => setShowModal(true)}>Request leave</PrimaryButton>
      </div>

      {balances && (
        <div className='grid grid-cols-2 gap-3 lg:grid-cols-4'>
          {balances.map((b) => (
            <BalanceCard key={b.type} b={b} />
          ))}
        </div>
      )}

      <div className='rounded-xl border border-slate-200 bg-white p-5'>
        <div className='mb-3 flex items-center gap-2'>
          <h2 className='text-sm font-semibold text-slate-700'>Your requests</h2>
          {leaves && (
            <span className='rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500'>
              {leaves.length}
            </span>
          )}
          {leaves && leaves.some((l) => LIVE.includes(l.status)) && (
            <span className='rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700'>
              {leaves.filter((l) => LIVE.includes(l.status)).length} pending
            </span>
          )}
        </div>
        {isLoadingMyLeaves && <TableSkeleton rows={4} columns={5} label='Loading your leaves' />}
        {myLeavesError && <p className='text-sm text-red-600'>{apiErrorMessage(myLeavesError)}</p>}
        {cancelLeaveError && (
          <p className='text-sm text-red-600'>{apiErrorMessage(cancelLeaveError)}</p>
        )}
        {leaves &&
          (leaves.length === 0 ? (
            <p className='text-sm text-slate-500'>You have not requested any leave yet.</p>
          ) : (
            <>
              {/* Phones: one card per request, so the Cancel action stays on screen. */}
              <ul className='space-y-3 sm:hidden'>
                {leaves.map((l) => (
                  <li key={l.id} className='rounded-lg border border-slate-200 p-3 text-sm'>
                    <div className='flex items-start justify-between gap-2'>
                      <div>
                        <p className='font-medium text-slate-800'>{leaveTypeLabel(l.type)}</p>
                        <p className='text-slate-600'>
                          {dateRange(l)} · {l.days} day{l.days === 1 ? '' : 's'}
                        </p>
                      </div>
                      <LeaveStatusBadge status={l.status} />
                    </div>
                    <p className='mt-1 text-xs text-slate-600'>
                      {leaveSlots(l)}
                      {l.status === 'declined' && l.decisionReason && (
                        <span className='ml-2 text-red-600'>({l.decisionReason})</span>
                      )}
                    </p>
                    <div className='mt-2 flex flex-wrap items-center justify-between gap-2'>
                      <LeaveCertificate leave={l} />
                      {renderCancel(l)}
                    </div>
                  </li>
                ))}
              </ul>
              <table className='hidden w-full text-left text-sm sm:table'>
                <thead>
                  <tr className='border-b border-slate-200 text-xs text-slate-500'>
                    <th scope='col' className='py-2 pr-3 font-medium'>
                      Type
                    </th>
                    <th scope='col' className='py-2 pr-3 font-medium'>
                      Dates
                    </th>
                    <th scope='col' className='py-2 pr-3 font-medium'>
                      Days
                    </th>
                    <th scope='col' className='py-2 pr-3 font-medium'>
                      Approvals
                    </th>
                    <th scope='col' className='py-2 pr-3 font-medium'>
                      Status
                    </th>
                    <th scope='col' className='py-2 font-medium'>
                      <span className='sr-only'>Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {leaves.map((l) => (
                    <tr key={l.id} className='border-b border-slate-100'>
                      <td className='py-2 pr-3'>
                        {leaveTypeLabel(l.type)}
                        <LeaveCertificate leave={l} />
                      </td>
                      <td className='py-2 pr-3 whitespace-nowrap'>{dateRange(l)}</td>
                      <td className='py-2 pr-3'>{l.days}</td>
                      <td className='py-2 pr-3 text-xs text-slate-600'>
                        {leaveSlots(l)}
                        {l.status === 'declined' && l.decisionReason && (
                          <span className='ml-2 text-red-600'>({l.decisionReason})</span>
                        )}
                      </td>
                      <td className='py-2 pr-3'>
                        <LeaveStatusBadge status={l.status} />
                      </td>
                      <td className='py-2'>{renderCancel(l)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          ))}
      </div>

      {showModal && (
        <RaiseLeaveModal
          // What the balances say this person may raise, menstrual appears
          // only when the backend offered it.
          types={(balances ?? []).map((b) => b.type)}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
};

export default MyLeavesPage;
