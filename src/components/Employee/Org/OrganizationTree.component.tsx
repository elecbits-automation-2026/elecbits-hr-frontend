import { useNavigate, useSearchParams } from 'react-router-dom';

import type { Me } from '@typeDefs/services/api/me.api.service.type';
import type { OrganizationTreeView } from '@typeDefs/services/api/organizations.api.service.type';
import { TabButton } from '@components/Common/Buttons/Buttons.component';
import QueryError from '@components/Common/Utilities/QueryError.component';
import { CardSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import { orgEmployeeRoute } from '@constants/Common/navigation/routes.constants';
import { useOrganizationTree } from '@hooks/Employee/Org/query/useOrganizationTree.hook';
import { inPortal } from '@utils/sections';
import OrgChart from '@components/Employee/Org/OrgChart.component';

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
  const { tree, isLoadingTree, treeError } = useOrganizationTree(me.organizationId, view);

  return (
    <div className='space-y-3'>
      <div className='flex flex-wrap items-center justify-end gap-3'>
        <span className='text-sm text-slate-600'>Go to</span>
        <div className='flex overflow-hidden rounded-md border border-slate-200 bg-white'>
          {VIEWS.map((v) => (
            <TabButton
              key={v.key}
              active={view === v.key}
              onClick={() => setParams({ tab: 'tree', view: v.key }, { replace: true })}
              className={`rounded-none ${
                view === v.key
                  ? 'bg-brand-50 text-brand-600'
                  : 'bg-transparent text-slate-600 hover:bg-slate-50'
              }`}
            >
              {v.label}
            </TabButton>
          ))}
        </div>
      </div>
      {isLoadingTree && <CardSkeleton lines={6} label='Loading the tree' />}
      {treeError && <QueryError error={treeError} />}
      {tree && tree.people.length === 0 && (
        <p className='rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600'>
          {view === 'department' && !tree.department
            ? "You're not in a department yet. Ask HR to add you to one."
            : 'Nobody to show here yet.'}
        </p>
      )}
      {tree && tree.people.length > 0 && (
        <div className='h-[70vh] min-h-96 overflow-hidden rounded-xl border border-slate-200'>
          <OrgChart
            key={view}
            people={tree.people}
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
