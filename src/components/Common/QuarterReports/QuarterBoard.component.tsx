import { useState } from 'react';

import {
  PrimaryButton,
  SecondaryButton,
  TabButton,
} from '@components/Common/Buttons/Buttons.component';
import { BAND_LOOK } from '@constants/Common/quarter.constants';
import { useCloseQuarter } from '@hooks/Common/QuarterReports/mutation/useCloseQuarter.hook';
import { useQuarterCycles } from '@hooks/Common/QuarterReports/query/useQuarterCycles.hook';
import { useQuarterView } from '@hooks/Common/QuarterReports/query/useQuarterView.hook';
import { apiErrorMessage } from '@utils/apiError';

import QuarterReportCard from './QuarterReportCard.component';

/**
 * Pick a quarter, see the team overview and each person's frozen report.
 * HR (`canClose`) also closes quarters. `scope='hr'` (default) shows the
 * people the viewer manages plus their HR reach; `scope='rm'` (the personal
 * My performance board) only the people they manage, the server filters.
 */
const QuarterBoard = ({
  canClose = false,
  scope = 'hr',
}: {
  canClose?: boolean;
  scope?: 'rm' | 'hr';
}) => {
  const { quarterCycles } = useQuarterCycles();
  const [picked, setPicked] = useState<string | null>(null);
  const [confirmEarly, setConfirmEarly] = useState(false);
  const name =
    picked ?? quarterCycles?.find((c) => c.closedAt)?.name ?? quarterCycles?.[0]?.name ?? null;
  const cycle = quarterCycles?.find((c) => c.name === name) ?? null;

  const { quarterView: view, quarterViewError } = useQuarterView(
    name,
    scope,
    name !== null && cycle?.closedAt !== null,
  );
  const { closeQuarter, isClosingQuarter, closeQuarterError } = useCloseQuarter(
    name,
    cycle?.current === true,
  );

  return (
    <div className='space-y-4'>
      <div className='flex flex-wrap items-center gap-2'>
        {(quarterCycles ?? []).map((c) => (
          <TabButton
            key={c.name}
            size='sm'
            active={c.name === name}
            onClick={() => {
              setPicked(c.name);
              setConfirmEarly(false);
            }}
            className='rounded-full font-normal'
          >
            {c.name}
            {c.closedAt ? ' · closed' : c.current ? ' · running' : ''}
          </TabButton>
        ))}
      </div>

      {cycle && !cycle.closedAt && (
        <div className='rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600'>
          <p>
            {cycle.name} ({cycle.startDate} → {cycle.endDate}) is still open, goals can still change
            and no reports exist yet.
          </p>
          {canClose && (
            <div className='mt-3'>
              {closeQuarterError && (
                <p className='mb-2 text-sm text-red-600'>{apiErrorMessage(closeQuarterError)}</p>
              )}
              {cycle.current && !confirmEarly ? (
                <SecondaryButton onClick={() => setConfirmEarly(true)}>
                  Close {cycle.name} early…
                </SecondaryButton>
              ) : (
                <span className='flex flex-wrap items-center gap-2'>
                  {cycle.current && (
                    <span className='text-xs text-amber-700'>
                      It runs until {cycle.endDate}. Closing now freezes every goal and writes the
                      reports from today&rsquo;s record. This cannot be undone.
                    </span>
                  )}
                  <PrimaryButton
                    loading={isClosingQuarter}
                    loadingLabel='Closing…'
                    onClick={() =>
                      closeQuarter(undefined, { onSuccess: () => setConfirmEarly(false) })
                    }
                  >
                    {`Close ${cycle.name} and write the reports`}
                  </PrimaryButton>
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {quarterViewError && (
        <p className='text-sm text-red-600'>{apiErrorMessage(quarterViewError)}</p>
      )}
      {view && (
        <>
          <p className='text-xs text-slate-500'>
            Closed {view.cycle.closedAt!.slice(0, 10)}
            {view.cycle.closedByName ? ` by ${view.cycle.closedByName}` : ''} ·{' '}
            {view.reports.length} report{view.reports.length === 1 ? '' : 's'} you can see.
          </p>
          {view.teams.length > 0 && (
            <div className='overflow-x-auto rounded-xl border border-slate-200 bg-white p-4'>
              <table className='w-full text-sm'>
                <thead>
                  <tr className='text-left text-xs text-slate-500'>
                    <th className='py-1 pr-3 font-medium'>Team (manager at close)</th>
                    <th className='py-1 pr-3 text-right font-medium'>People</th>
                    <th className='py-1 pr-3 text-right font-medium'>Avg score</th>
                    {(Object.keys(BAND_LOOK) as Array<keyof typeof BAND_LOOK>).map((b) => (
                      <th key={b} className='py-1 pr-3 text-right font-medium'>
                        {b === 'below' ? '<50' : b}
                      </th>
                    ))}
                    <th className='py-1 text-right font-medium'>Unscored</th>
                  </tr>
                </thead>
                <tbody>
                  {view.teams.map((t) => (
                    <tr key={t.rm?.id ?? 'none'} className='border-t border-slate-100'>
                      <td className='py-1.5 pr-3 text-slate-700'>{t.rm?.name ?? 'No manager'}</td>
                      <td className='py-1.5 pr-3 text-right tabular-nums'>{t.people}</td>
                      <td className='py-1.5 pr-3 text-right tabular-nums'>
                        {t.averageScore ?? '-'}
                      </td>
                      <td className='py-1.5 pr-3 text-right tabular-nums'>{t.bands.E3}</td>
                      <td className='py-1.5 pr-3 text-right tabular-nums'>{t.bands.E2}</td>
                      <td className='py-1.5 pr-3 text-right tabular-nums'>{t.bands.E1}</td>
                      <td className='py-1.5 pr-3 text-right tabular-nums text-red-600'>
                        {t.bands.below}
                      </td>
                      <td className='py-1.5 text-right tabular-nums text-slate-500'>
                        {t.bands.unscored}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <ul className='space-y-2'>
            {view.reports.map((r) => (
              <QuarterReportCard key={r.id} report={r} canAdjust showPerson />
            ))}
          </ul>
        </>
      )}
    </div>
  );
};

export default QuarterBoard;
