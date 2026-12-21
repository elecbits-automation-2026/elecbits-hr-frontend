import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';

import DocumentTypesPanel from '@components/Hrbp/EmployeeDocuments/DocumentTypesPanel.component';
import DocumentsPanel from '@components/Hrbp/EmployeeDocuments/DocumentsPanel.component';
import PageTabs from '@components/Common/Tabs/PageTabs.component';
import { meApi } from '@services/api/me.api';
import { tabsFor } from '@utils/sections';

type Tab = 'types' | 'documents';

/**
 * Employee documents (HR and Admin): every person's documents, and the list of types they
 * are filed under. The tabs come from the server (`me.navigation`) and the buttons follow
 * `employee-document:*` and `employee-document-type:*`.
 */
const EmployeeDocumentsPage = () => {
  const [params, setParams] = useSearchParams();
  const { data: me } = useQuery({ queryKey: ['me'], queryFn: meApi.get, staleTime: 60_000 });
  const tabs = tabsFor(me, 'hr-employee-documents') as { key: Tab; label: string }[];
  const tab = tabs.find((t) => t.key === params.get('tab'))?.key ?? tabs[0]?.key;

  if (!me || !tab) return null;
  return (
    <div className='w-full space-y-4'>
      <div>
        <h1 className='text-2xl font-semibold text-slate-800'>Employee documents</h1>
        <p className='text-sm text-slate-500'>
          Each person&rsquo;s ID proofs, certificates and letters, and the kinds of document a
          record can hold.
        </p>
      </div>
      <PageTabs<Tab>
        tabs={tabs}
        active={tab}
        onChange={(key) => setParams(key === tabs[0]?.key ? {} : { tab: key }, { replace: true })}
      />
      {tab === 'types' && <DocumentTypesPanel me={me} />}
      {tab === 'documents' && <DocumentsPanel me={me} />}
    </div>
  );
};

export default EmployeeDocumentsPage;
