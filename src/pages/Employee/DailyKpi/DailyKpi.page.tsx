import { useMemo, useState } from 'react';

import { GhostButton, SecondaryButton } from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import { CardSkeleton, TableSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import PageTabs from '@components/Common/Tabs/PageTabs.component';
import { useDailyKpi } from '@hooks/Employee/DailyKpi/query/useDailyKpi.hook';
import { useMe } from '@hooks/Common/Navigation/query/useMe.hook';
import { MAX_DAYS_BACK, longDate, shift, todayIso } from '@pages/Employee/DailyKpi/DailyKpi.data';
import MyDay from '@pages/Employee/DailyKpi/MyDay.component';
import PeopleTable from '@pages/Employee/DailyKpi/PeopleTable.component';
import { apiErrorMessage } from '@utils/apiError';
import { tabsFor } from '@utils/sections';
import type { Tab } from '@typeDefs/pages/Employee/DailyKpi/DailyKpi.page.type';

/**
 * Daily KPI (learner, 2026-11-16): a day against the record. Nothing here is
 * typed in, attendance, work updates and goals are held against the
 * department's targets (Settings → People → Department KPI targets).
 * Everyone sees their own day; managers their team; HR everyone.
 */
const DailyKpiPage = () => {
  const today = todayIso();
  const oldest = shift(today, -MAX_DAYS_BACK);
  const [date, setDate] = useState(today);
  const [picked, setTab] = useState<Tab>('me');
  const { me } = useMe(60_000);

  // My day | My team (Manager role) | Everyone (HR): the tabs the server lists for this person.
  const tabs = useMemo(
    () => tabsFor(me, 'daily-kpi').map((t) => ({ key: t.key as Tab, label: t.label })),
    [me],
  );
  const tab: Tab = tabs.some((t) => t.key === picked) ? picked : (tabs[0]?.key ?? 'me');

  const { dailyKpi, isLoadingDailyKpi, dailyKpiError } = useDailyKpi(tab, date, !!me);

  return (
    <div className='w-full space-y-4'>
      <div>
        <h1 className='text-2xl font-semibold text-slate-800'>Daily KPI</h1>
        <p className='text-sm text-slate-500'>
          A day against the record, read from attendance, work updates and goals. Nothing here is
          typed in.
        </p>
      </div>

      <div className='flex flex-wrap items-center gap-2'>
        <SecondaryButton
          onClick={() => setDate(shift(date, -1))}
          disabled={date <= oldest}
          className='px-3 py-1.5'
          aria-label='Previous day'
        >
          ◀
        </SecondaryButton>
        <InputField
          aria-label='Date'
          type='date'
          value={date}
          min={oldest}
          max={today}
          onChange={(e) => e.target.value && setDate(e.target.value)}
          inputClassName='w-auto py-1.5'
        />
        <SecondaryButton
          onClick={() => setDate(shift(date, 1))}
          disabled={date >= today}
          className='px-3 py-1.5'
          aria-label='Next day'
        >
          ▶
        </SecondaryButton>
        {date !== today && (
          <GhostButton
            onClick={() => setDate(today)}
            className='bg-slate-100 px-3 py-1.5 hover:bg-slate-200 hover:text-slate-600'
          >
            Today
          </GhostButton>
        )}
        <span className='text-sm text-slate-600'>{longDate(date)}</span>
      </div>

      {tabs.length > 1 && <PageTabs<Tab> tabs={tabs} active={tab} onChange={setTab} />}

      {isLoadingDailyKpi &&
        (tab === 'me' ? (
          <CardSkeleton lines={4} label='Loading your day' />
        ) : (
          <TableSkeleton columns={8} label='Loading the team' />
        ))}
      {dailyKpiError && <p className='text-sm text-red-600'>{apiErrorMessage(dailyKpiError)}</p>}
      {dailyKpi && tab === 'me' && <MyDay data={dailyKpi} today={today} onPick={setDate} />}
      {dailyKpi && tab !== 'me' && <PeopleTable data={dailyKpi} />}
    </div>
  );
};

export default DailyKpiPage;
