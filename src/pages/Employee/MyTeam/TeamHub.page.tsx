import { useSearchParams } from 'react-router-dom';

import { TabButton } from '@components/Common/Buttons/Buttons.component';
import { useMe } from '@hooks/Common/Navigation/query/useMe.hook';
import { useTeamLeaves } from '@hooks/Employee/MyTeam/query/useTeamLeaves.hook';
import { useTeamWfh } from '@hooks/Employee/MyTeam/query/useTeamWfh.hook';
import { tabsFor } from '@utils/sections';
import Teammates from '@components/Employee/MyTeam/Teammates.component';
import TeamAttendancePage from '@pages/Employee/Attendance/TeamAttendance.page';
import TeamLeavesPage from '@pages/Employee/Leaves/TeamLeaves.page';
import MyTeamPage from '@pages/Employee/MyTeam/MyTeam.page';
import type { Tab } from '@typeDefs/pages/Employee/MyTeam/TeamHub.page.type';

/**
 * My team. Everyone sees their manager and teammates (read only). A manager
 * also gets one place for the people who route to me, People (the team
 * list + person sheets), Attendance (calendar / summary + remote-work
 * requests to decide) and Leave (requests to decide). It merges the former
 * My team, Team attendance and Team leaves pages (learner, 2026-11-05);
 * the old URLs redirect here with ?tab=. The tabs shown are the ones the
 * server lists for this person (`me.navigation`).
 */
const TeamHubPage = () => {
  const [params, setParams] = useSearchParams();
  const asked = params.get('tab');
  const { me } = useMe();
  const tabs = tabsFor(me, 'my-team') as { key: Tab; label: string }[];
  const first = tabs[0]?.key ?? 'teammates';
  const tab: Tab = tabs.some((t) => t.key === asked) ? (asked as Tab) : first;
  const has = (key: Tab) => tabs.some((t) => t.key === key);

  // What is waiting on me per tab, the same queries the tabs use (cached).
  const { teamLeaves: leaves } = useTeamLeaves(has('leave'));
  const { teamWfh: wfh } = useTeamWfh(has('attendance'));
  const waiting: Record<Tab, number> = {
    people: 0,
    teammates: 0,
    attendance: (wfh ?? []).filter(
      (w) => w.status === 'pending' || w.status === 'partially_approved',
    ).length,
    leave: (leaves ?? []).filter(
      (l) =>
        (l.status === 'pending' || l.status === 'partially_approved') &&
        l.rmRequired &&
        !l.rmApprovedBy,
    ).length,
  };

  return (
    <div className='w-full space-y-4'>
      <h1 className='text-2xl font-semibold text-slate-800'>My team</h1>
      {tabs.length > 1 && (
        <div className='flex flex-wrap gap-2'>
          {tabs.map((t) => (
            <TabButton
              key={t.key}
              active={tab === t.key}
              onClick={() => setParams(t.key === first ? {} : { tab: t.key }, { replace: true })}
              className='gap-0 rounded-full px-3 py-1 font-normal'
            >
              {t.label}
              {waiting[t.key] > 0 && (
                <span
                  className={`ml-1.5 rounded-full px-1.5 text-xs ${
                    tab === t.key ? 'bg-white/25' : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {waiting[t.key]}
                </span>
              )}
            </TabButton>
          ))}
        </div>
      )}
      {tab === 'teammates' && <Teammates />}
      {tab === 'people' && <MyTeamPage embedded />}
      {tab === 'attendance' && <TeamAttendancePage embedded />}
      {tab === 'leave' && <TeamLeavesPage embedded />}
    </div>
  );
};

export default TeamHubPage;
