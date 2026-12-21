import { useState } from 'react';

import type { AccessSelection } from '@typeDefs/services/api/access.api.service.type';
import type { EmployeeAccessPanelProps } from '@typeDefs/components/Admin/Access/EmployeeAccessPanel.component.type';
import AccessTree from '@components/Admin/Access/AccessTree.component';
import { PrimaryButton, SecondaryButton } from '@components/Common/Buttons/Buttons.component';
import CheckboxField from '@components/Common/Form/CheckboxField.component';
import SelectField from '@components/Common/Form/SelectField.component';
import QueryError from '@components/Common/Utilities/QueryError.component';
import { EMPTY_SELECTION } from '@constants/Admin/access.constants';
import { useReplaceEmployeeAccess } from '@hooks/Admin/Access/mutation/useReplaceEmployeeAccess.hook';
import { useEmployeeAccess } from '@hooks/Admin/Access/query/useEmployeeAccess.hook';
import { useEmployees } from '@hooks/Admin/Access/query/useEmployees.hook';
import { apiErrorMessage } from '@utils/apiError';

/** One person's access: their roles, plus single permissions on top. */
const EmployeeAccessPanel = ({ tree, roles }: EmployeeAccessPanelProps) => {
  const [employeeId, setEmployeeId] = useState('');
  const [draft, setDraft] = useState<AccessSelection | null>(null);
  const { employees } = useEmployees();
  const { employeeAccess, employeeAccessError } = useEmployeeAccess(employeeId);

  const roleIds = new Set(roles.map((r) => r.id));
  const current = draft ?? employeeAccess ?? EMPTY_SELECTION;
  const heldRoles = current.groupIds.filter((id) => roleIds.has(id));
  // The tree edits feature groups and single permissions; roles are the checkboxes above it.
  const treeValue = {
    groupIds: current.groupIds.filter((id) => !roleIds.has(id)),
    permissionIds: current.permissionIds,
  };

  const { replaceEmployeeAccess, isReplacingEmployeeAccess, replaceEmployeeAccessError } =
    useReplaceEmployeeAccess(employeeId, { onSuccess: () => setDraft(null) });

  const bypass = employeeAccess?.portalType === 'admin';
  return (
    <div className='rounded-xl border border-slate-200 bg-white p-5'>
      <h2 className='text-lg font-semibold text-slate-800'>One person’s access</h2>
      <p className='mt-1 text-sm text-slate-500'>
        Their roles, plus anything extra just for them. Saving replaces what they have, and it
        applies on their next request.
      </p>
      <SelectField
        aria-label='Person'
        value={employeeId}
        onChange={(e) => {
          setEmployeeId(e.target.value);
          setDraft(null);
        }}
        className='mt-3'
        selectClassName='sm:w-96'
        placeholder='Choose a person…'
      >
        {(employees ?? [])
          .filter((e) => e.status !== 'inactive')
          .map((e) => (
            <option key={e.id} value={e.id}>
              {e.name} ({e.employeeCode})
            </option>
          ))}
      </SelectField>

      {employeeAccessError && <QueryError error={employeeAccessError} />}
      {employeeAccess && bypass && (
        <p className='mt-3 text-sm text-slate-600'>
          An admin account holds every permission; there is nothing to give.
        </p>
      )}
      {employeeAccess && !bypass && (
        <div className='mt-4 space-y-4'>
          <div>
            <h3 className='text-xs font-semibold uppercase tracking-wide text-slate-500'>Roles</h3>
            <div className='mt-1 flex flex-wrap gap-x-5 gap-y-1'>
              {roles.map((r) => (
                <CheckboxField
                  key={r.id}
                  label={r.name}
                  checked={heldRoles.includes(r.id)}
                  onChange={() =>
                    setDraft({
                      groupIds: heldRoles.includes(r.id)
                        ? current.groupIds.filter((id) => id !== r.id)
                        : [...current.groupIds, r.id],
                      permissionIds: current.permissionIds,
                    })
                  }
                />
              ))}
            </div>
          </div>
          <div>
            <h3 className='text-xs font-semibold uppercase tracking-wide text-slate-500'>
              Extra, just for them
            </h3>
            <div className='mt-1'>
              <AccessTree
                groups={tree}
                value={treeValue}
                onChange={(next) =>
                  setDraft({
                    groupIds: [...heldRoles, ...next.groupIds],
                    permissionIds: next.permissionIds,
                  })
                }
              />
            </div>
          </div>
          <p className='text-xs text-slate-500'>
            Right now they hold {employeeAccess.effective.length} permission
            {employeeAccess.effective.length === 1 ? '' : 's'} in all.
          </p>
          {replaceEmployeeAccessError && (
            <p className='text-sm text-red-600'>{apiErrorMessage(replaceEmployeeAccessError)}</p>
          )}
          <div className='flex gap-2'>
            <PrimaryButton
              disabled={!draft}
              loading={isReplacingEmployeeAccess}
              loadingLabel='Saving…'
              onClick={() => replaceEmployeeAccess(current)}
            >
              Save access
            </PrimaryButton>
            {draft && (
              <SecondaryButton onClick={() => setDraft(null)}>Discard changes</SecondaryButton>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeAccessPanel;
