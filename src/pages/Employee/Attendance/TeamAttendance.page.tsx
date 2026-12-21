import { useState } from 'react';

import ApprovalActions from '@components/Common/Attendance/ApprovalActions.component';
import TeamCalendarGrid from '@components/Common/Attendance/TeamCalendarGrid.component';
import { TabButton } from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import { ListSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import { useDecideWfh } from '@hooks/Employee/Attendance/mutation/useDecideWfh.hook';
import { useTeamAttendance } from '@hooks/Employee/Attendance/query/useTeamAttendance.hook';
import { useTeamWfh } from '@hooks/Employee/Attendance/query/useTeamWfh.hook';
import { apiErrorMessage } from '@utils/apiError';
import { wfhSlots } from '@utils/approvals';

const currentMonth = () => new Date().toLocaleDateString('en-CA').slice(0, 7);

/**
 * The RM's attendance surface: per-report month summaries plus the
 * pending WFH queue. Visible only to RMs via nav gating;
 * the backend filters by relationship regardless.
 */
const TeamAttendancePage = ({ embedded = false }: { embedded?: boolean }) => {
  const [month, setMonth] = useState(currentMonth());
  const [view, setView] = useState<'calendar' | 'summary'>('calendar');

  const {
    teamAttendance: team,
    isLoadingTeamAttendance,
    teamAttendanceError,
  } = useTeamAttendance(month);
  const { teamWfh } = useTeamWfh();
  const { decideWfh, isDecidingWfh, decideWfhError } = useDecideWfh();

  const pendingWfh = (teamWfh ?? []).filter(
    (w) => w.status === 'pending' || w.status === 'partially_approved',
  );
  const decideError = decideWfhError;

  return (
    <div className='w-full space-y-4'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        {embedded ? (
          <span className='text-sm text-slate-500'>Your people&rsquo;s days this month</span>
        ) : (
          <h1 className='text-2xl font-semibold text-slate-800'>Team attendance</h1>
        )}
        <div className='flex items-center gap-2'>
          {(['calendar', 'summary'] as const).map((v) => (
            <TabButton
              key={v}
              active={view === v}
              onClick={() => setView(v)}
              className='px-3 py-1.5 capitalize'
            >
              {v}
            </TabButton>
          ))}
          <InputField
            aria-label='Month'
            type='month'
            value={month}
            onChange={(e) => setMonth(e.target.value || currentMonth())}
            inputClassName='w-auto'
          />
        </div>
      </div>

      {decideError && <p className='text-sm text-red-600'>{apiErrorMessage(decideError)}</p>}

      <div className='rounded-xl border border-slate-200 bg-white p-5'>
        {isLoadingTeamAttendance && <ListSkeleton rows={5} label='Loading team attendance' />}
        {teamAttendanceError && (
          <p className='text-sm text-red-600'>{apiErrorMessage(teamAttendanceError)}</p>
        )}
        {team && team.length === 0 && (
          <p className='text-sm text-slate-500'>Nobody reports to you.</p>
        )}
        {team && team.length > 0 && view === 'calendar' && (
          <TeamCalendarGrid months={team} today={new Date().toLocaleDateString('en-CA')} />
        )}
        {team && team.length > 0 && view === 'summary' && (
          <div className='overflow-x-auto'>
            <table className='w-full text-left text-sm'>
              <thead>
                <tr className='border-b border-slate-200 text-xs text-slate-500'>
                  <th className='py-2 pr-3 font-medium'>Employee</th>
                  <th className='py-2 pr-3 font-medium'>Present</th>
                  <th className='py-2 pr-3 font-medium'>Absent</th>
                  <th className='py-2 pr-3 font-medium'>Leave</th>
                  <th className='py-2 pr-3 font-medium'>Remote</th>
                  <th className='py-2 pr-3 font-medium'>Late ins</th>
                  <th className='py-2 pr-3 font-medium'>Early outs</th>
                  <th className='py-2 pr-3 font-medium'>Marked by HR</th>
                </tr>
              </thead>
              <tbody>
                {team.map((t) => (
                  <tr key={t.employee.id} className='border-b border-slate-100'>
                    <td className='py-2 pr-3'>
                      {t.employee.name}
                      <span className='ml-1 font-mono text-xs text-slate-500'>
                        {t.employee.employeeCode}
                      </span>
                    </td>
                    <td className='py-2 pr-3'>{t.summary.present}</td>
                    <td className='py-2 pr-3'>{t.summary.absent}</td>
                    <td className='py-2 pr-3'>{t.summary.leave}</td>
                    <td className='py-2 pr-3'>{t.summary.wfh}</td>
                    <td className={`py-2 pr-3 ${t.summary.lateIns > 0 ? 'text-red-600' : ''}`}>
                      {t.summary.lateIns}
                    </td>
                    <td className={`py-2 pr-3 ${t.summary.earlyOuts > 0 ? 'text-red-600' : ''}`}>
                      {t.summary.earlyOuts}
                    </td>
                    <td
                      className='py-2 pr-3'
                      title='Days HR marked by hand, hover the day in the calendar for the reason'
                    >
                      {t.summary.regularized}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className='grid grid-cols-1 gap-4 lg:grid-cols-2'>
        <div className='rounded-xl border border-slate-200 bg-white p-5'>
          <h2 className='mb-3 text-sm font-semibold text-slate-700'>
            Pending remote-work requests ({pendingWfh.length})
          </h2>
          {pendingWfh.length === 0 && <p className='text-sm text-slate-500'>Nothing pending.</p>}
          {pendingWfh.map((w) => (
            <div
              key={w.id}
              className='flex items-center justify-between gap-3 border-b border-slate-100 py-2 text-sm'
            >
              <span>
                <b>{w.employee.name}</b> ·{' '}
                {w.startDate === w.endDate ? w.startDate : `${w.startDate} → ${w.endDate}`}
                {w.reason && <span className='ml-1 text-slate-500'>({w.reason})</span>}
                <span className='ml-2 text-xs text-slate-500'>{wfhSlots(w)}</span>
              </span>
              {w.rmApprovedBy ? (
                // The RM slot is already filled, nothing left to do here.
                <span className='text-xs text-slate-500'>you approved, awaiting HR</span>
              ) : (
                <ApprovalActions
                  disabled={isDecidingWfh}
                  onApprove={() => decideWfh({ id: w.id, input: { decision: 'approve' } })}
                  onDecline={(reason) =>
                    decideWfh({ id: w.id, input: { decision: 'decline', reason } })
                  }
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TeamAttendancePage;
