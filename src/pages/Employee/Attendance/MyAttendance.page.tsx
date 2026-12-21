import { useState } from 'react';

import type { ApprovalStatus } from '@typeDefs/services/api/attendance.api.service.type';
import ColumnChart from '@components/Common/Charts/ColumnChart.component';
import MonthCalendar from '@components/Common/Attendance/MonthCalendar.component';
import RaiseLeaveModal from '@components/Employee/Leaves/RaiseLeaveModal.component';
import WfhModal from '@components/Employee/Attendance/WfhModal.component';
import {
  PrimaryButton,
  SecondaryButton,
  SubtleLinkButton,
} from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import { ListSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import { useCancelWfh } from '@hooks/Employee/Attendance/mutation/useCancelWfh.hook';
import { usePunch } from '@hooks/Employee/Attendance/mutation/usePunch.hook';
import { useMyAttendance } from '@hooks/Employee/Attendance/query/useMyAttendance.hook';
import { useMyWfh } from '@hooks/Employee/Attendance/query/useMyWfh.hook';
import { useLeaveBalances } from '@hooks/Employee/Leaves/query/useLeaveBalances.hook';
import { apiErrorMessage } from '@utils/apiError';
import { attendancePct, averageHours } from '@utils/attendance';
import { wfhSlots } from '@utils/approvals';

const currentMonth = () => new Date().toLocaleDateString('en-CA').slice(0, 7);

const time = (iso: string | null) =>
  iso ? new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-';

const statusChip: Record<ApprovalStatus, string> = {
  pending: 'bg-amber-50 text-amber-700',
  partially_approved: 'bg-blue-50 text-blue-700',
  approved: 'bg-green-50 text-green-700',
  declined: 'bg-red-50 text-red-700',
  cancelled: 'bg-slate-100 text-slate-500',
};

const TIMING_LABEL: Record<string, string> = {
  ontime: 'on time',
  grace: '≤15 min off',
  late: 'late',
  early: 'left early',
  compensated: 'full hours worked',
};
const TIMING_TEXT: Record<string, string> = {
  ontime: 'text-green-700',
  grace: 'text-amber-600',
  late: 'text-red-600',
  early: 'text-red-600',
  compensated: 'text-purple-600',
};

const Chip = ({ status }: { status: ApprovalStatus }) => (
  <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${statusChip[status]}`}>
    {status.replace('_', ' ')}
  </span>
);

/** Own attendance: punch buttons, classified month calendar, WFH requests. */
const MyAttendancePage = () => {
  const [month, setMonth] = useState(currentMonth());
  const [showWfh, setShowWfh] = useState(false);
  // "Apply leave for this day" from an absent day on the calendar.
  const [leaveFor, setLeaveFor] = useState<string | null>(null);
  const { balances } = useLeaveBalances(leaveFor !== null);

  const { attendance, isLoadingAttendance, attendanceError } = useMyAttendance(month);
  const { myWfh } = useMyWfh();

  const { checkIn, isCheckingIn, checkInError, checkOut, isCheckingOut, checkOutError } =
    usePunch();
  const { cancelWfh, isCancellingWfh } = useCancelWfh();

  const today = attendance?.today ?? null;
  const summary = attendance?.summary;
  // Month stats up to today (a past month: all of it), same rules as My team.
  const todayDate = new Date().toLocaleDateString('en-CA');
  const days = attendance?.days ?? [];
  const pct = attendancePct(days, todayDate);
  const hours = averageHours(days, todayDate);
  const hourPoints = days
    .filter((d) => d.date <= todayDate && d.workedHours !== null)
    .map((d) => ({
      key: d.date,
      label: String(Number(d.date.slice(8))),
      title: new Date(`${d.date}T00:00:00`).toLocaleDateString([], {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      }),
      values: [d.workedHours as number],
      note: d.status === 'wfh' ? 'remote' : undefined,
    }));
  const punchError = checkInError ?? checkOutError;
  // A full-day approved leave makes today inert, the backend rejects the
  // punch anyway; hiding the buttons is the honest UI for it.
  const todayStatus = attendance?.days.find((d) => d.date === today?.date)?.status;
  const onLeaveToday = todayStatus === 'leave';

  return (
    <div className='w-full space-y-4'>
      <div className='flex items-center justify-between'>
        <h1 className='text-2xl font-semibold text-slate-800'>Attendance</h1>
        <div className='flex gap-2'>
          <SecondaryButton onClick={() => setShowWfh(true)}>Request remote work</SecondaryButton>
        </div>
      </div>

      {today && (
        <div className='flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-white p-5'>
          <div className='flex-1'>
            <div className='text-xs font-medium uppercase tracking-wide text-slate-500'>Today</div>
            <div className='mt-1 text-sm text-slate-600'>
              {onLeaveToday ? (
                <span className='font-medium text-blue-700'>
                  You’re on approved leave today, enjoy the day off.
                </span>
              ) : today.checkedIn ? (
                <>
                  In {time(today.checkInAt)}
                  {today.checkInTiming && (
                    <span className={`ml-1 text-xs ${TIMING_TEXT[today.checkInTiming]}`}>
                      ({TIMING_LABEL[today.checkInTiming]})
                    </span>
                  )}
                  {today.checkedOut ? (
                    <>
                      {' · Out '}
                      {time(today.checkOutAt)}
                      {today.checkOutTiming && (
                        <span className={`ml-1 text-xs ${TIMING_TEXT[today.checkOutTiming]}`}>
                          ({TIMING_LABEL[today.checkOutTiming]})
                        </span>
                      )}
                    </>
                  ) : (
                    ' · working'
                  )}
                  {today.source === 'remote' && (
                    <span className='ml-2 text-purple-600'>remote (approved)</span>
                  )}
                </>
              ) : (
                'Not checked in yet'
              )}
            </div>
          </div>
          {!onLeaveToday && !today.checkedIn && (
            <PrimaryButton
              loading={isCheckingIn}
              loadingLabel='Locating…'
              onClick={() => checkIn()}
            >
              Check in
            </PrimaryButton>
          )}
          {today.checkedIn && !today.checkedOut && (
            <PrimaryButton
              loading={isCheckingOut}
              loadingLabel='Locating…'
              onClick={() => checkOut()}
              className='bg-slate-700 hover:bg-slate-600'
            >
              Check out
            </PrimaryButton>
          )}
          {punchError && (
            <p className='w-full text-sm text-red-600'>{apiErrorMessage(punchError)}</p>
          )}
        </div>
      )}

      <div className='rounded-xl border border-slate-200 bg-white p-5'>
        <div className='mb-4 flex flex-wrap items-center justify-between gap-3'>
          <InputField
            aria-label='Month'
            type='month'
            value={month}
            onChange={(e) => setMonth(e.target.value || currentMonth())}
            inputClassName='w-auto'
          />
          {summary && (
            <div className='flex flex-wrap gap-3 text-xs text-slate-500'>
              <span>
                Present: <b className='text-slate-700'>{summary.present}</b>
              </span>
              <span>
                Absent: <b className='text-slate-700'>{summary.absent}</b>
              </span>
              <span>
                Leave: <b className='text-slate-700'>{summary.leave}</b>
              </span>
              <span>
                Remote: <b className='text-slate-700'>{summary.wfh}</b>
              </span>
              <span>
                Late ins: <b className='text-slate-700'>{summary.lateIns}</b>
              </span>
              <span>
                Early outs: <b className='text-slate-700'>{summary.earlyOuts}</b>
              </span>
              {summary.regularized > 0 && (
                <span title='Days HR marked by hand, the dashed outline on the calendar; click a day for the reason'>
                  Marked by HR: <b className='text-slate-700'>{summary.regularized}</b>
                </span>
              )}
              <span title='Present over the working days so far (week offs, holidays and full-day leave left out; half a day counts 0.5)'>
                Attendance: <b className='text-slate-700'>{pct ? `${pct.pct}%` : '-'}</b>
              </span>
              <span title='Average over the days with a check-in and a check-out'>
                Avg hours: <b className='text-slate-700'>{hours ? `${hours.avg} h` : '-'}</b>
              </span>
            </div>
          )}
        </div>
        {isLoadingAttendance && <ListSkeleton rows={6} label='Loading attendance' />}
        {attendanceError && (
          <p className='text-sm text-red-600'>{apiErrorMessage(attendanceError)}</p>
        )}
        {attendance && <MonthCalendar days={attendance.days} onApplyLeave={setLeaveFor} />}
        {hourPoints.length > 0 && (
          <div className='mt-5'>
            <ColumnChart
              title='Hours worked per day'
              series={[{ key: 'hours', label: 'Hours' }]}
              points={hourPoints}
              format={(n) => `${n} h`}
              footnote='Days with a check-in and a check-out only.'
            />
          </div>
        )}
      </div>

      <div className='grid grid-cols-1 gap-4 lg:grid-cols-2'>
        <div className='rounded-xl border border-slate-200 bg-white p-5'>
          <h2 className='mb-3 text-sm font-semibold text-slate-700'>My remote-work requests</h2>
          {myWfh && myWfh.length === 0 && <p className='text-sm text-slate-500'>None yet.</p>}
          {myWfh?.map((w) => (
            <div
              key={w.id}
              className='flex items-center justify-between border-b border-slate-100 py-2 text-sm'
            >
              <span>
                {w.startDate === w.endDate ? w.startDate : `${w.startDate} → ${w.endDate}`}
                <span className='ml-2 text-xs text-slate-500'>{wfhSlots(w)}</span>
              </span>
              <span className='flex items-center gap-2'>
                <Chip status={w.status} />
                {(w.status === 'pending' || w.status === 'partially_approved') && (
                  <SubtleLinkButton
                    disabled={isCancellingWfh}
                    onClick={() => cancelWfh(w.id)}
                    className='text-xs hover:text-red-600'
                  >
                    Cancel
                  </SubtleLinkButton>
                )}
              </span>
            </div>
          ))}
        </div>
      </div>

      {showWfh && <WfhModal onClose={() => setShowWfh(false)} />}
      {leaveFor && balances && (
        <RaiseLeaveModal
          types={balances.map((b) => b.type)}
          initialStart={leaveFor}
          onClose={() => setLeaveFor(null)}
        />
      )}
    </div>
  );
};

export default MyAttendancePage;
