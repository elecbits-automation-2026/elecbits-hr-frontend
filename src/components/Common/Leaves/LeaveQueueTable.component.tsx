import { useEffect, useRef, useState } from 'react';
import InputField from '@components/Common/Form/InputField.component';

import {
  DangerButton,
  DangerOutlineButton,
  PrimaryButton,
  SubtleLinkButton,
} from '@components/Common/Buttons/Buttons.component';

import type { LeaveRequest } from '@typeDefs/services/api/leaves.api.service.type';
import { leaveTypeLabel } from '@constants/Common/leaves/leave.constants';
import { leaveSlots } from '@utils/approvals';
import LeaveStatusBadge from './LeaveStatusBadge.component';

const dateRange = (l: LeaveRequest) =>
  l.startDate === l.endDate
    ? `${l.startDate}${l.dayPart !== 'full' ? ` (${l.dayPart === 'first_half' ? '1st half' : '2nd half'})` : ''}`
    : `${l.startDate} → ${l.endDate}`;

/** When the request was raised, approvers weigh how long it has waited. */
const appliedOn = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

// Approval slots read as names: "RM: Rahul Verma · HR: pending" (user decision).

const LIVE = ['pending', 'partially_approved'];

/**
 * What the viewer's own approval slot allows on a live request: 'act' shows
 * the buttons; a string explains why there is nothing left to do here. A
 * partially-approved request must not offer Approve/Decline to the approver
 * whose slot is already filled, the backend would reject it anyway.
 */
const slotState = (l: LeaveRequest, slot: 'rm' | 'hr'): 'act' | string | null => {
  if (!LIVE.includes(l.status)) return null;
  if (slot === 'rm') {
    if (!l.rmRequired) return 'HR slot only';
    return l.rmApprovedBy ? 'you approved, awaiting HR' : 'act';
  }
  if (!l.hrRequired) return 'RM only, HR slot waived';
  return l.hrApprovedBy ? 'HR approved, awaiting RM' : 'act';
};

/**
 * One queue table for both approver surfaces (RM "Team leaves" and HR
 * "Leaves"); `slot` says which approval slot the viewer fills. Declining asks
 * for an optional reason inline, never through a browser prompt.
 */
const LeaveQueueTable = ({
  leaves,
  slot,
  onDecide,
  deciding,
}: {
  leaves: LeaveRequest[];
  slot: 'rm' | 'hr';
  onDecide: (id: string, decision: 'approve' | 'decline', reason?: string) => void;
  deciding: boolean;
}) => {
  const [decliningId, setDecliningId] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const reasonRef = useRef<HTMLInputElement>(null);
  // Focus the reason box as soon as it opens.
  useEffect(() => {
    if (decliningId) reasonRef.current?.focus();
  }, [decliningId]);

  const confirmDecline = (id: string) => {
    if (!reason.trim()) return; // declines must carry a reason (user decision)
    onDecide(id, 'decline', reason.trim());
    setDecliningId(null);
    setReason('');
  };

  if (leaves.length === 0) {
    return <p className='text-sm text-slate-500'>No leave requests here.</p>;
  }

  return (
    <div className='overflow-x-auto'>
      <table className='w-full text-left text-sm'>
        <thead>
          <tr className='border-b border-slate-200 text-xs text-slate-500'>
            <th className='py-2 pr-3 font-medium'>Employee</th>
            <th className='py-2 pr-3 font-medium'>Type</th>
            <th className='py-2 pr-3 font-medium'>Dates</th>
            <th className='py-2 pr-3 font-medium'>Days</th>
            <th className='py-2 pr-3 font-medium'>Reason</th>
            <th className='py-2 pr-3 font-medium'>Approvals</th>
            <th className='py-2 pr-3 font-medium'>Status</th>
            <th className='py-2 font-medium'>Actions</th>
          </tr>
        </thead>
        <tbody>
          {leaves.map((l) => (
            <tr key={l.id} className='border-b border-slate-100 align-top'>
              <td className='py-2 pr-3'>
                {l.employee.name}
                <span className='ml-1 font-mono text-xs text-slate-500'>
                  {l.employee.employeeCode}
                </span>
              </td>
              <td className='py-2 pr-3'>
                {leaveTypeLabel(l.type)}
                {l.type === 'sick' && l.certificate && (
                  <span className='block text-xs text-slate-500'>certificate attached</span>
                )}
                {l.type === 'sick' && !l.certificate && l.certificateNeeded && (
                  <span className='block text-xs text-amber-700'>certificate missing</span>
                )}
              </td>
              <td className='py-2 pr-3 whitespace-nowrap'>
                {dateRange(l)}
                <span className='block text-xs text-slate-500'>
                  applied {appliedOn(l.createdAt)}
                </span>
              </td>
              <td className='py-2 pr-3'>{l.days}</td>
              <td className='max-w-48 py-2 pr-3 text-slate-500'>{l.reason ?? '-'}</td>
              <td className='py-2 pr-3 whitespace-nowrap text-xs text-slate-500'>
                {leaveSlots(l)}
              </td>
              <td className='py-2 pr-3'>
                <LeaveStatusBadge status={l.status} />
              </td>
              <td className='py-2'>
                {slotState(l, slot) !== null && slotState(l, slot) !== 'act' && (
                  <span className='text-xs text-slate-500'>{slotState(l, slot)}</span>
                )}
                {slotState(l, slot) === 'act' &&
                  (decliningId === l.id ? (
                    <div className='flex items-center gap-2'>
                      <InputField
                        aria-label='Reason (required)'
                        ref={reasonRef}
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder='Reason (required)'
                        className='w-40 space-y-0'
                        inputClassName='px-2 py-1 text-xs'
                      />
                      <DangerButton
                        size='sm'
                        disabled={deciding || !reason.trim()}
                        onClick={() => confirmDecline(l.id)}
                      >
                        Decline
                      </DangerButton>
                      <SubtleLinkButton
                        onClick={() => setDecliningId(null)}
                        className='text-xs hover:text-slate-600'
                      >
                        ✕
                      </SubtleLinkButton>
                    </div>
                  ) : (
                    <div className='flex gap-2'>
                      <PrimaryButton
                        size='sm'
                        // Sick leave over 3 days needs its certificate first (server-enforced).
                        disabled={deciding || (l.certificateNeeded && !l.certificate)}
                        title={
                          l.certificateNeeded && !l.certificate
                            ? 'Waiting for the medical certificate'
                            : undefined
                        }
                        onClick={() => onDecide(l.id, 'approve')}
                      >
                        Approve
                      </PrimaryButton>
                      <DangerOutlineButton
                        size='sm'
                        disabled={deciding}
                        onClick={() => {
                          setDecliningId(l.id);
                          setReason('');
                        }}
                        className='border-red-200 px-2 py-1 font-medium text-red-600'
                      >
                        Decline
                      </DangerOutlineButton>
                    </div>
                  ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default LeaveQueueTable;
