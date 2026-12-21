import { BAND_LOOK } from '@constants/Common/quarter.constants';
import SheetCard from '@components/Employee/MyTeam/SheetCard.component';
import { usePersonQuarterReports } from '@hooks/Employee/MyTeam/query/usePersonQuarterReports.hook';

/** The sheet's latest closed quarter report, with the earlier scores in one line. */
const PersonSheetQuarter = ({ employeeId }: { employeeId: string }) => {
  const { quarterReports } = usePersonQuarterReports(employeeId);
  const latestReport = quarterReports?.[0] ?? null;
  return (
    <SheetCard
      title={latestReport ? `Quarter report · ${latestReport.cycleName}` : 'Quarter report'}
    >
      {!latestReport ? (
        <p className='text-sm text-slate-500'>No closed quarter yet.</p>
      ) : (
        <div className='space-y-1.5 text-sm'>
          <div className='flex flex-wrap items-center gap-2'>
            <span className='text-2xl font-semibold tabular-nums text-slate-800'>
              {latestReport.finalScore ?? '-'}
            </span>
            {latestReport.finalBand && (
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-medium ${BAND_LOOK[latestReport.finalBand].cls}`}
              >
                {BAND_LOOK[latestReport.finalBand].label}
              </span>
            )}
          </div>
          <p className='text-xs text-slate-500'>
            computed {latestReport.computedScore ?? '-'}
            {latestReport.adjustedByName && ` · final set by ${latestReport.adjustedByName}`}
            {' · '}updates {latestReport.updates.submitted}/{latestReport.updates.expected}
            {' · '}attendance{' '}
            {latestReport.attendance.attendancePct === null
              ? '-'
              : `${latestReport.attendance.attendancePct}%`}
          </p>
          {(quarterReports?.length ?? 0) > 1 && (
            <p className='text-xs text-slate-500'>
              Earlier:{' '}
              {quarterReports!
                .slice(1, 4)
                .map((r) => `${r.cycleName} ${r.finalScore ?? '-'}`)
                .join(' · ')}
            </p>
          )}
        </div>
      )}
    </SheetCard>
  );
};

export default PersonSheetQuarter;
