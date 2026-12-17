import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';

import SessionRequests from '@components/Employee/OpenDoor/SessionRequests.component';
import PageTabs from '@components/Common/Tabs/PageTabs.component';
import ConcernsPage from '@pages/Employee/Concerns/Concerns.page';
import OpenDoorPage from '@pages/Employee/OpenDoor/OpenDoor.page';
import { meApi } from '@services/api/me.api';
import { openDoorApi } from '@services/api/openDoor.api';
import { tabsFor } from '@utils/sections';

type Tab = 'concerns' | 'open-door' | 'requests';

/**
 * Grievances (test-pass fix 2026-10-22): one home for everything that the
 * hrbp.grievances grant powers — formal concerns, open-door sessions, and
 * session requests. The tab lives in `?tab=` so notification links land on
 * the right one; /concerns and /open-door redirect here. The tabs shown are
 * the ones the server lists for this person (`me.navigation`).
 */
const GrievancesPage = () => {
  const [params, setParams] = useSearchParams();
  const raw = params.get('tab');
  const me = useQuery({ queryKey: ['me'], queryFn: meApi.get, staleTime: 60_000 });
  const allowed = tabsFor(me.data, 'grievances');
  const tab: Tab = allowed.some((t) => t.key === raw)
    ? (raw as Tab)
    : ((allowed[0]?.key as Tab | undefined) ?? 'concerns');
  const requests = useQuery({
    queryKey: ['open-door-requests'],
    queryFn: openDoorApi.requests,
    enabled: allowed.some((t) => t.key === 'requests'),
  });
  const waitingOnMe = (requests.data?.incoming ?? []).filter(
    (r) => r.status === 'requested',
  ).length;
  const tabs = allowed.map((t) => ({
    key: t.key as Tab,
    label: t.label,
    count: t.key === 'requests' ? waitingOnMe : undefined,
  }));

  return (
    <div className='w-full max-w-4xl space-y-4'>
      <div>
        <h1 className='text-2xl font-semibold text-slate-800'>Concerns &amp; open door</h1>
        <p className='text-sm text-slate-500'>
          Raise a concern formally, or talk to someone — book an open-door slot or ask for a time.
        </p>
      </div>
      <PageTabs
        tabs={tabs}
        active={tab}
        onChange={(t) => setParams({ tab: t }, { replace: true })}
      />
      {tab === 'concerns' && <ConcernsPage embedded />}
      {tab === 'open-door' && <OpenDoorPage embedded />}
      {tab === 'requests' && <SessionRequests />}
    </div>
  );
};

export default GrievancesPage;
