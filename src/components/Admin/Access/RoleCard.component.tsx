import { useState } from 'react';

import type { RoleCardProps } from '@typeDefs/components/Admin/Access/RoleCard.component.type';
import AccessTree from '@components/Admin/Access/AccessTree.component';
import {
  DangerLinkButton,
  LinkButton,
  PrimaryButton,
} from '@components/Common/Buttons/Buttons.component';
import SelectField from '@components/Common/Form/SelectField.component';
import { ListSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import ConfirmDialog from '@components/Common/Utilities/ConfirmDialog.component';
import { useAssignRole } from '@hooks/Admin/Access/mutation/useAssignRole.hook';
import { useDeleteRole } from '@hooks/Admin/Access/mutation/useDeleteRole.hook';
import { useRevokeRole } from '@hooks/Admin/Access/mutation/useRevokeRole.hook';
import { useEmployees } from '@hooks/Admin/Access/query/useEmployees.hook';
import { useRoleHolders } from '@hooks/Admin/Access/query/useRoleHolders.hook';
import { apiErrorMessage } from '@utils/apiError';

/** One role: what it gives (read-only tree), who holds it, give / take away. */
const RoleCard = ({ role, tree, onEdit, onDuplicate }: RoleCardProps) => {
  const [showAccess, setShowAccess] = useState(false);
  const [selected, setSelected] = useState('');
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const { holders, isLoadingHolders } = useRoleHolders(role.id);
  const { employees } = useEmployees();

  const { assignRole, isAssigningRole, assignRoleError } = useAssignRole(role.id, {
    onSuccess: () => setSelected(''),
  });
  const { revokeRole, isRevokingRole, revokeRoleError } = useRevokeRole(role.id);
  const { deleteRole, isDeletingRole, deleteRoleError } = useDeleteRole(role.id);

  const holderIds = new Set((holders ?? []).map((h) => h.employeeId));
  const assignable = (employees ?? []).filter(
    (e) => e.status !== 'inactive' && !holderIds.has(e.id),
  );
  const error = assignRoleError ?? revokeRoleError;

  return (
    <div className='rounded-xl border border-slate-200 bg-white p-5'>
      <div className='flex flex-wrap items-baseline justify-between gap-3'>
        <h2 className='text-lg font-semibold text-slate-800'>
          {role.name}
          {role.isSystem && (
            <span className='ml-2 rounded-full bg-slate-100 px-2 py-0.5 align-middle text-xs font-normal text-slate-500'>
              built-in
            </span>
          )}
        </h2>
        <span className='flex items-baseline gap-3 text-xs'>
          {!role.isSystem && (
            <LinkButton onClick={() => onEdit(role)} className='text-xs'>
              Edit
            </LinkButton>
          )}
          <LinkButton onClick={() => onDuplicate(role)} className='text-xs'>
            Duplicate
          </LinkButton>
          {!role.isSystem && (
            <DangerLinkButton
              disabled={isDeletingRole}
              onClick={() => setConfirmingDelete(true)}
              className='text-xs'
            >
              Delete
            </DangerLinkButton>
          )}
        </span>
      </div>
      {role.description && <p className='mt-1 text-sm text-slate-500'>{role.description}</p>}
      {role.isSystem && (
        <p className='mt-1 text-xs text-slate-500'>
          Built-in roles come with the app and change only with it. Duplicate one to adjust it.
        </p>
      )}

      <LinkButton onClick={() => setShowAccess(!showAccess)} className='mt-3 text-xs'>
        {showAccess ? 'Hide what it gives' : 'What it gives'}
      </LinkButton>
      {showAccess && (
        <div className='mt-2'>
          <AccessTree
            groups={tree}
            value={{ groupIds: role.groupIds, permissionIds: role.permissionIds }}
            readOnly
          />
        </div>
      )}

      <div className='mt-4'>
        <h3 className='text-xs font-semibold uppercase tracking-wide text-slate-500'>
          Held by {role.holderCount}
        </h3>
        {isLoadingHolders && (
          <div className='mt-1'>
            <ListSkeleton rows={2} label='Loading holders' />
          </div>
        )}
        <ul className='mt-1 max-h-56 space-y-1 overflow-y-auto text-sm'>
          {(holders ?? []).map((h) => (
            <li key={h.employeeId} className='flex items-center justify-between gap-2'>
              <span className='text-slate-700'>
                {h.name} <span className='text-xs text-slate-400'>{h.employeeCode}</span>
              </span>
              <DangerLinkButton
                disabled={isRevokingRole}
                onClick={() => revokeRole(h.employeeId)}
                className='text-xs'
              >
                Take away
              </DangerLinkButton>
            </li>
          ))}
        </ul>
        <div className='mt-2 flex gap-2'>
          <SelectField
            aria-label={`Give ${role.name} to`}
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            className='min-w-0 flex-1'
            placeholder='Give this role to…'
          >
            {assignable.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name} ({e.employeeCode})
              </option>
            ))}
          </SelectField>
          <PrimaryButton
            disabled={!selected}
            loading={isAssigningRole}
            loadingLabel='Adding…'
            onClick={() => assignRole(selected)}
          >
            Add
          </PrimaryButton>
        </div>
        {error && <p className='mt-2 text-sm text-red-600'>{apiErrorMessage(error)}</p>}
      </div>
      {!role.isSystem && (
        <ConfirmDialog
          open={confirmingDelete}
          onOpenChange={setConfirmingDelete}
          title={`Delete the role “${role.name}”?`}
          confirmLabel='Delete'
          pendingLabel='Deleting…'
          tone='danger'
          pending={isDeletingRole}
          error={deleteRoleError ? apiErrorMessage(deleteRoleError) : undefined}
          onConfirm={() => deleteRole(undefined, { onSuccess: () => setConfirmingDelete(false) })}
        />
      )}
    </div>
  );
};

export default RoleCard;
