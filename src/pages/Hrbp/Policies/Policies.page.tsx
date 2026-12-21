import { useState } from 'react';

import type { Policy } from '@typeDefs/services/api/policies.api.service.type';
import * as policiesApi from '@services/api/policies.api.service';
import {
  LinkButton,
  PrimaryButton,
  RowButton,
  TabButton,
} from '@components/Common/Buttons/Buttons.component';
import { TableSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import { useManagedPolicies } from '@hooks/Hrbp/Policies/query/useManagedPolicies.hook';
import { usePolicyTracker } from '@hooks/Hrbp/Policies/query/usePolicyTracker.hook';
import { apiErrorMessage } from '@utils/apiError';
import { openFile } from '@utils/download';
import { countsFor, fmtDay } from '@pages/Hrbp/Policies/Policies.data';
import PolicyModal from '@pages/Hrbp/Policies/PolicyModal.component';
import PolicyTrackerPanel from '@pages/Hrbp/Policies/PolicyTrackerPanel.component';
import RetireButton from '@pages/Hrbp/Policies/RetireButton.component';

/** Acknowledgement tracker + policy management, behind hrbp.policies. */
const HrPoliciesPage = () => {
  const [tab, setTab] = useState<'tracker' | 'manage'>('tracker');
  const [editing, setEditing] = useState<Policy | null>(null);
  const [adding, setAdding] = useState(false);

  const [department, setDepartment] = useState('');
  const [missingOnly, setMissingOnly] = useState(false);

  // Both tabs use the tracker: the Manage table shows "N of M signed" per policy.
  const { tracker, isLoadingTracker, trackerError } = usePolicyTracker();
  const { policies: list, isLoadingPolicies, policiesError } = useManagedPolicies(tab === 'manage');

  // Signed on the whole roster, regardless of the filter (the Manage tab has none).
  const signedOf = (policyId: string) =>
    tracker?.policies.some((p) => p.id === policyId) ? countsFor(policyId, tracker.rows) : null;

  return (
    <div className='w-full space-y-4'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <h1 className='text-2xl font-semibold text-slate-800'>Policies</h1>
        <div className='flex flex-wrap items-center gap-2'>
          {(['tracker', 'manage'] as const).map((t) => (
            <TabButton
              key={t}
              active={tab === t}
              onClick={() => setTab(t)}
              className='px-3 py-1.5 capitalize'
            >
              {t === 'tracker' ? 'Acknowledgements' : 'Manage'}
            </TabButton>
          ))}
          <PrimaryButton onClick={() => setAdding(true)} className='px-3 py-1.5'>
            + Add policy
          </PrimaryButton>
        </div>
      </div>

      {tab === 'tracker' && (
        <div className='rounded-xl border border-slate-200 bg-white p-5'>
          {isLoadingTracker && <TableSkeleton label='Loading acknowledgements' />}
          {trackerError && <p className='text-sm text-red-600'>{apiErrorMessage(trackerError)}</p>}
          {tracker && tracker.policies.length === 0 && (
            <p className='text-sm text-slate-500'>
              No ack-required policies yet, add one under Manage.
            </p>
          )}
          {tracker && tracker.policies.length > 0 && (
            <PolicyTrackerPanel
              tracker={tracker}
              department={department}
              onDepartment={setDepartment}
              missingOnly={missingOnly}
              onMissingOnly={setMissingOnly}
            />
          )}
        </div>
      )}

      {tab === 'manage' && (
        <div className='rounded-xl border border-slate-200 bg-white p-5'>
          {isLoadingPolicies && <TableSkeleton columns={7} label='Loading policies' />}
          {policiesError && (
            <p className='text-sm text-red-600'>{apiErrorMessage(policiesError)}</p>
          )}
          {list && list.length === 0 && <p className='text-sm text-slate-500'>No policies yet.</p>}
          {list && list.length > 0 && (
            <div className='overflow-x-auto'>
              <table className='min-w-full text-sm'>
                <thead>
                  <tr className='text-left text-xs uppercase tracking-wide text-slate-500'>
                    <th className='py-2 pr-4'>Policy</th>
                    <th className='py-2 pr-4'>Category</th>
                    <th className='py-2 pr-4'>Version</th>
                    <th className='py-2 pr-4'>Effective</th>
                    <th className='py-2 pr-4'>Sign-off</th>
                    <th className='py-2 pr-4'>Document</th>
                    <th className='py-2'></th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((p) => (
                    <tr
                      key={p.id}
                      className={`border-t border-slate-100 ${p.retiredAt ? 'opacity-60' : ''}`}
                    >
                      <td className='py-2 pr-4'>
                        <span className='font-medium text-slate-700'>{p.title}</span>
                        <span className='ml-2 text-xs text-slate-500'>{p.code}</span>
                        {p.retiredAt && (
                          <span
                            title={`Retired ${new Date(p.retiredAt).toLocaleDateString()}, hidden from employees and the tracker; signatures kept`}
                            className='ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500'
                          >
                            retired
                          </span>
                        )}
                      </td>
                      <td className='py-2 pr-4 capitalize text-slate-600'>{p.category}</td>
                      <td className='py-2 pr-4 text-slate-600'>v{p.version}</td>
                      <td className='py-2 pr-4 text-slate-600'>
                        {p.effectiveFrom ? (
                          fmtDay(p.effectiveFrom)
                        ) : (
                          <span className='text-slate-500'>-</span>
                        )}
                      </td>
                      <td className='py-2 pr-4 text-slate-600'>
                        {p.ackRequired ? 'required' : 'not required'}
                        {(() => {
                          const n = signedOf(p.id);
                          return n ? (
                            <span className='block text-xs text-slate-500'>
                              {n.ok} of {n.total} signed
                            </span>
                          ) : null;
                        })()}
                      </td>
                      <td className='py-2 pr-4'>
                        {p.hasDocument ? (
                          <RowButton
                            onClick={() => void policiesApi.documentFile(p.id).then(openFile)}
                            className='rounded-full bg-green-50 px-2 py-0.5 text-xs text-green-700 hover:underline'
                          >
                            PDF in DB
                          </RowButton>
                        ) : p.docUrl ? (
                          <span className='rounded-full bg-amber-50 px-2 py-0.5 text-xs text-amber-700'>
                            external link
                          </span>
                        ) : (
                          <span className='text-xs text-slate-500'>none</span>
                        )}
                      </td>
                      <td className='py-2 text-right'>
                        <span className='inline-flex items-center gap-3'>
                          <LinkButton
                            onClick={() => setEditing(p)}
                            className='text-xs hover:underline'
                          >
                            Edit
                          </LinkButton>
                          <RetireButton policy={p} />
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {(adding || editing) && (
        <PolicyModal
          existing={editing}
          onClose={() => {
            setAdding(false);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
};

export default HrPoliciesPage;
