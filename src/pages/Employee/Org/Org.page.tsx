import { useSearchParams } from 'react-router-dom';

import PageTabs from '@components/Common/Tabs/PageTabs.component';
import EmployeeDirectory from '@components/Employee/Org/EmployeeDirectory.component';
import OrganizationTree from '@components/Employee/Org/OrganizationTree.component';
import { useMe } from '@hooks/Common/Navigation/query/useMe.hook';
import { tabsFor } from '@utils/sections';
import type { Tab } from '@typeDefs/pages/Employee/Org/Org.page.type';

/**
 * Org (everyone): who works here. Employee Directory lists people as cards, Organization
 * Tree draws who reports to whom. The tabs come from the server (`me.navigation`, 'org').
 */
const OrgPage = () => {
  const [params, setParams] = useSearchParams();
  const { me } = useMe();
  const tabs = tabsFor(me, 'org') as { key: Tab; label: string }[];
  const tab = tabs.find((t) => t.key === params.get('tab'))?.key ?? tabs[0]?.key;

  if (!me || !tab) return null;
  return (
    <div className='w-full space-y-4'>
      <h1 className='text-2xl font-semibold text-slate-800'>Org</h1>
      <PageTabs<Tab>
        tabs={tabs}
        active={tab}
        onChange={(key) => setParams(key === tabs[0]?.key ? {} : { tab: key }, { replace: true })}
      />
      {tab === 'directory' && <EmployeeDirectory me={me} />}
      {tab === 'tree' && <OrganizationTree me={me} />}
    </div>
  );
};

export default OrgPage;
