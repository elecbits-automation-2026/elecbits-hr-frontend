import { useQuery } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';

import type { Me, OrganizationTreeView } from '@app-types/api.types';
import QueryError from '@components/Common/Utilities/QueryError.component';
import { orgEmployeeRoute } from '@constants/Common/navigation/routes.constants';
import { organizationsApi } from '@services/api/organizations.api';
import { inPortal } from '@utils/sections';

import OrgChart from './OrgChart.component';

const VIEWS: { key: OrganizationTreeView; label: string }[] = [
  { key: 'department', label: 'My Department' },
  { key: 'organization', label: 'Top of the Org' },
];

/** Who reports to whom: my own department, or everyone from the top of the org. */
const OrganizationTree = ({ me }: { me: Me }) => {
  const navigate = useNavigate();
  // In the URL, so coming back from a person lands on the same tree.
  const [params, setParams] = useSearchParams();
  const view: OrganizationTreeView =
    params.get('view') === 'organization' ? 'organization' : 'department';
  const tree = useQuery({
    queryKey: ['organization-tree', me.organizationId, view],
    queryFn: () => organizationsApi.getTree(me.organizationId, view),
  });

  return (
    <div className='space-y-3'>
      <div className='flex flex-wrap items-center justify-end gap-3'>
        <span className='text-sm text-slate-600'>Go to</span>
        <div className='flex overflow-hidden rounded-md border border-slate-200 bg-white'>
          {VIEWS.map((v) => (
            <button
              key={v.key}
              type='button'
              aria-pressed={view === v.key}
              onClick={() => setParams({ tab: 'tree', view: v.key }, { replace: true })}
              className={`px-4 py-2 text-sm font-medium ${
                view === v.key ? 'bg-brand-50 text-brand-600' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>
      {tree.isLoading && <p className='text-sm text-slate-500'>Loading…</p>}
      {tree.error && <QueryError error={tree.error} />}
      {tree.data && tree.data.people.length === 0 && (
        <p className='rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600'>
          {view === 'department' && !tree.data.department
            ? "You're not in a department yet. Ask HR to add you to one."
            : 'Nobody to show here yet.'}
        </p>
      )}
      {tree.data && tree.data.people.length > 0 && (
        <div className='h-[70vh] min-h-96 overflow-hidden rounded-xl border border-slate-200'>
          <OrgChart
            key={view}
            people={tree.data.people}
            meId={me.id}
            openTops={view === 'department'}
            onOpen={(id) => navigate(inPortal(me, orgEmployeeRoute(id)))}
          />
        </div>
      )}
    </div>
  );
};

export default OrganizationTree;
