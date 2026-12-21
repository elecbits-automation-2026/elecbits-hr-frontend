import { useState } from 'react';

import type { Role } from '@typeDefs/services/api/access.api.service.type';
import EmployeeAccessPanel from '@components/Admin/Access/EmployeeAccessPanel.component';
import RoleCard from '@components/Admin/Access/RoleCard.component';
import RoleEditor from '@components/Admin/Access/RoleEditor.component';
import { PrimaryButton } from '@components/Common/Buttons/Buttons.component';
import { CardListSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import QueryError from '@components/Common/Utilities/QueryError.component';
import { usePermissionTree } from '@hooks/Admin/Access/query/usePermissionTree.hook';
import { useRoles } from '@hooks/Admin/Access/query/useRoles.hook';

/**
 * Roles & access (docs/permissions-migration-plan.md). Every action is a permission; roles
 * bundle them. The Employee role (the self-service basics) is given to every new employee
 * automatically. Changes apply on the person's next request, nobody changes their own
 * access, and the audit log records every change, all enforced by the server.
 */
const RolesAccessPage = () => {
  const [editing, setEditing] = useState<{ role?: Role; copyOf?: Role } | null>(null);
  // Remount the editor each time it opens so its state starts from the seed.
  const [version, setVersion] = useState(0);
  const open = (next: { role?: Role; copyOf?: Role }) => {
    setEditing(next);
    setVersion((v) => v + 1);
  };

  const { roles, isLoadingRoles, rolesError } = useRoles();
  const { permissionTree, isLoadingPermissionTree, permissionTreeError } = usePermissionTree();

  if (isLoadingRoles || isLoadingPermissionTree) return <CardListSkeleton label='Loading roles' />;
  if (rolesError || permissionTreeError)
    return <QueryError error={rolesError ?? permissionTreeError} />;
  const groups = permissionTree ?? [];
  const list = roles ?? [];

  return (
    <div className='space-y-4'>
      <div className='flex items-center justify-between'>
        <h1 className='text-2xl font-semibold text-slate-800'>Roles &amp; access</h1>
        <PrimaryButton onClick={() => open({})}>New role</PrimaryButton>
      </div>
      <p className='text-sm text-slate-500'>
        Everything in the app is a permission. A role is a named set of them; every employee gets
        the <b>Employee</b> role (the self-service basics) when they are added. Changes apply the
        next time the person uses the app, and every change is recorded in the audit log.
      </p>

      {editing && (
        <RoleEditor
          key={version}
          tree={groups}
          role={editing.role}
          copyOf={editing.copyOf}
          onClose={() => setEditing(null)}
        />
      )}

      <EmployeeAccessPanel tree={groups} roles={list} />

      <div className='grid gap-4 lg:grid-cols-2'>
        {list.map((role) => (
          <RoleCard
            key={role.id}
            role={role}
            tree={groups}
            onEdit={(r) => open({ role: r })}
            onDuplicate={(r) => open({ copyOf: r })}
          />
        ))}
      </div>
    </div>
  );
};

export default RolesAccessPage;
