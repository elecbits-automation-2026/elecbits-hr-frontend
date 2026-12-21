import type { SheetAttendanceCounts } from '@typeDefs/components/Employee/MyTeam/PersonSheet.component.type';
import SheetCard from '@components/Employee/MyTeam/SheetCard.component';

/** The sheet's attendance card: one stacked bar and its legend. */
const PersonSheetAttendance = ({
  counts,
  working,
}: {
  counts: SheetAttendanceCounts;
  working: number;
}) => (
  <SheetCard
    title='Attendance this month'
    right={
      working > 0 ? (
        <span className='text-xs text-slate-500'>{working} working days so far</span>
      ) : undefined
    }
  >
    {working === 0 ? (
      <p className='text-sm text-slate-500'>No working days recorded yet.</p>
    ) : (
      <>
        {/* One stacked bar, every state owns its app-wide hue. */}
        <div className='flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100'>
          {counts.present > 0 && (
            <div
              className='bg-green-500'
              style={{ width: `${(counts.present / working) * 100}%` }}
            />
          )}
          {counts.wfh > 0 && (
            <div className='bg-blue-400' style={{ width: `${(counts.wfh / working) * 100}%` }} />
          )}
          {counts.half > 0 && (
            <div className='bg-orange-400' style={{ width: `${(counts.half / working) * 100}%` }} />
          )}
          {counts.leave > 0 && (
            <div className='bg-blue-600' style={{ width: `${(counts.leave / working) * 100}%` }} />
          )}
          {counts.absent > 0 && (
            <div className='bg-red-500' style={{ width: `${(counts.absent / working) * 100}%` }} />
          )}
        </div>
        <div className='mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500'>
          {counts.present > 0 && (
            <span>
              <span className='mr-1 inline-block h-2 w-2 rounded-sm bg-green-500' />
              present {counts.present}
            </span>
          )}
          {counts.wfh > 0 && (
            <span>
              <span className='mr-1 inline-block h-2 w-2 rounded-sm bg-blue-400' />
              remote {counts.wfh}
            </span>
          )}
          {counts.half > 0 && (
            <span>
              <span className='mr-1 inline-block h-2 w-2 rounded-sm bg-orange-400' />
              half-day {counts.half}
            </span>
          )}
          {counts.leave > 0 && (
            <span>
              <span className='mr-1 inline-block h-2 w-2 rounded-sm bg-blue-600' />
              leave {counts.leave}
            </span>
          )}
          {counts.absent > 0 && (
            <span>
              <span className='mr-1 inline-block h-2 w-2 rounded-sm bg-red-500' />
              absent {counts.absent}
            </span>
          )}
        </div>
      </>
    )}
  </SheetCard>
);

export default PersonSheetAttendance;
