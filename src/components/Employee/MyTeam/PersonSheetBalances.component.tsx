import { leaveTypeLabel } from '@constants/Common/leaves/leave.constants';
import { ListSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import SheetCard from '@components/Employee/MyTeam/SheetCard.component';
import { useTeamMemberBalances } from '@hooks/Employee/MyTeam/query/useTeamMemberBalances.hook';
import { apiErrorMessage } from '@utils/apiError';

/** The sheet's leave balances (menstrual leave never reaches this view). */
const PersonSheetBalances = ({ employeeId }: { employeeId: string }) => {
  const { balances, isLoadingBalances, balancesError } = useTeamMemberBalances(employeeId);
  return (
    <SheetCard title='Leave balances'>
      {isLoadingBalances && <ListSkeleton rows={3} label='Loading leave balances' />}
      {balancesError && <p className='text-sm text-red-600'>{apiErrorMessage(balancesError)}</p>}
      {balances && (
        <div className='space-y-2'>
          {balances.map((b) => {
            const total = b.allocated === null ? null : Math.min(b.opening + b.allocated, 30);
            const usedPct = total ? Math.min(100, (b.used / total) * 100) : 0;
            return (
              <div key={b.type}>
                <div className='flex items-baseline justify-between text-sm'>
                  <span className='text-slate-600'>{leaveTypeLabel(b.type)}</span>
                  <span className='font-mono text-xs tabular-nums text-slate-500'>
                    {b.remaining === null
                      ? `${b.used} used`
                      : `${b.remaining} left · ${b.used}/${total}`}
                  </span>
                </div>
                {total !== null && (
                  <div className='mt-1 h-1 w-full overflow-hidden rounded-full bg-slate-100'>
                    <div
                      className={`h-full rounded-full ${usedPct >= 100 ? 'bg-red-400' : 'bg-brand-500'}`}
                      style={{ width: `${usedPct}%` }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </SheetCard>
  );
};

export default PersonSheetBalances;
