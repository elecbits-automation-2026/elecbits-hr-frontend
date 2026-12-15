import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { AccessSelection, PermissionGroupNode, Role } from '@app-types/api.types';
import AccessTree from '@components/Admin/Access/AccessTree.component';
import QueryError from '@components/Common/Utilities/QueryError.component';
import { accessApi } from '@services/api/access.api';
import { employeesApi } from '@services/api/employees.api';
import { apiErrorMessage } from '@utils/apiError';

const EMPTY: AccessSelection = { groupIds: [], permissionIds: [] };
const btn =
  'rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-500 disabled:opacity-50';
const btnGhost =
  'rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50';
const link = 'text-brand-600 hover:text-brand-500';

/** Role editor: a name and what it gives, picked from the permission tree. */
const RoleEditor = ({
  tree,
  role,
  copyOf,
  onClose,
}: {
  tree: PermissionGroupNode[];
  /** Set when editing; unset when creating (optionally from `copyOf`). */
  role?: Role;
  copyOf?: Role;
  onClose: () => void;
}) => {
  const queryClient = useQueryClient();
  const from = role ?? copyOf;
  const [name, setName] = useState(role?.name ?? (copyOf ? `${copyOf.name} (copy)` : ''));
  const [description, setDescription] = useState(from?.description ?? '');
  const [selection, setSelection] = useState<AccessSelection>(
    from ? { groupIds: from.groupIds, permissionIds: from.permissionIds } : EMPTY,
  );

  const save = useMutation({
    mutationFn: () => {
      const body = { name: name.trim(), description: description.trim() || null, ...selection };
      return role ? accessApi.updateRole(role.id, body) : accessApi.createRole(body);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      onClose();
    },
  });

  const empty = selection.groupIds.length === 0 && selection.permissionIds.length === 0;
  return (
    <div className='rounded-xl border border-brand-200 bg-white p-5'>
      <h2 className='text-lg font-semibold text-slate-800'>
        {role ? `Edit ${role.name}` : 'New role'}
      </h2>
      <div className='mt-3 grid gap-2 sm:grid-cols-2'>
        <input
          aria-label='Role name'
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder='Role name (e.g. HR — leave only)'
          className='rounded-md border border-slate-300 px-3 py-2 text-sm'
        />
        <input
          aria-label='Who it’s for (optional)'
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder='Who it’s for (optional)'
          className='rounded-md border border-slate-300 px-3 py-2 text-sm'
        />
      </div>
      <div className='mt-4'>
        <AccessTree groups={tree} value={selection} onChange={setSelection} />
      </div>
      {save.error && <p className='mt-2 text-sm text-red-600'>{apiErrorMessage(save.error)}</p>}
      <div className='mt-4 flex flex-wrap items-center gap-2'>
        <button
          type='button'
          disabled={!name.trim() || empty || save.isPending}
          onClick={() => save.mutate()}
          className={btn}
        >
          {save.isPending ? 'Saving…' : role ? 'Save changes' : 'Create role'}
        </button>
        <button type='button' onClick={onClose} className={btnGhost}>
          Cancel
        </button>
        {role && role.holderCount > 0 && (
          <span className='text-xs text-slate-500'>
            Applies to all {role.holderCount} holder{role.holderCount === 1 ? '' : 's'} on their
            next request.
          </span>
        )}
      </div>
    </div>
  );
};

/** One role: what it gives (read-only tree), who holds it, give / take away. */
const RoleCard = ({
  role,
  tree,
  onEdit,
  onDuplicate,
}: {
  role: Role;
  tree: PermissionGroupNode[];
  onEdit: (role: Role) => void;
  onDuplicate: (role: Role) => void;
}) => {
  const queryClient = useQueryClient();
  const [showAccess, setShowAccess] = useState(false);
  const [selected, setSelected] = useState('');

  const holders = useQuery({
    queryKey: ['role-holders', role.id],
    queryFn: () => accessApi.listRoleHolders(role.id),
  });
  const { data: employees } = useQuery({ queryKey: ['employees'], queryFn: employeesApi.list });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['role-holders', role.id] });
    queryClient.invalidateQueries({ queryKey: ['roles'] });
  };
  const assign = useMutation({
    mutationFn: (employeeId: string) => accessApi.assignRole(role.id, employeeId),
    onSuccess: () => {
      setSelected('');
      refresh();
    },
  });
  const revoke = useMutation({
    mutationFn: (employeeId: string) => accessApi.revokeRole(role.id, employeeId),
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: () => accessApi.deleteRole(role.id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['roles'] }),
  });

  const holderIds = new Set((holders.data ?? []).map((h) => h.employeeId));
  const assignable = (employees ?? []).filter(
    (e) => e.status !== 'inactive' && !holderIds.has(e.id),
  );
  const error = assign.error ?? revoke.error ?? remove.error;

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
            <button type='button' onClick={() => onEdit(role)} className={link}>
              Edit
            </button>
          )}
          <button type='button' onClick={() => onDuplicate(role)} className={link}>
            Duplicate
          </button>
          {!role.isSystem && (
            <button
              type='button'
              disabled={remove.isPending}
              onClick={() => {
                if (window.confirm(`Delete the role “${role.name}”?`)) remove.mutate();
              }}
              className='text-red-600 hover:text-red-500'
            >
              Delete
            </button>
          )}
        </span>
      </div>
      {role.description && <p className='mt-1 text-sm text-slate-500'>{role.description}</p>}
      {role.isSystem && (
        <p className='mt-1 text-xs text-slate-500'>
          Built-in roles come with the app and change only with it. Duplicate one to adjust it.
        </p>
      )}

      <button
        type='button'
        onClick={() => setShowAccess(!showAccess)}
        className={`mt-3 text-xs ${link}`}
      >
        {showAccess ? 'Hide what it gives' : 'What it gives'}
      </button>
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
        {holders.isLoading && <p className='mt-1 text-sm text-slate-500'>Loading…</p>}
        <ul className='mt-1 max-h-56 space-y-1 overflow-y-auto text-sm'>
          {(holders.data ?? []).map((h) => (
            <li key={h.employeeId} className='flex items-center justify-between gap-2'>
              <span className='text-slate-700'>
                {h.name} <span className='text-xs text-slate-400'>{h.employeeCode}</span>
              </span>
              <button
                type='button'
                disabled={revoke.isPending}
                onClick={() => revoke.mutate(h.employeeId)}
                className='text-xs text-red-600 hover:text-red-500'
              >
                Take away
              </button>
            </li>
          ))}
        </ul>
        <div className='mt-2 flex gap-2'>
          <select
            aria-label={`Give ${role.name} to`}
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            className='min-w-0 flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm'
          >
            <option value=''>Give this role to…</option>
            {assignable.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name} ({e.employeeCode})
              </option>
            ))}
          </select>
          <button
            type='button'
            disabled={!selected || assign.isPending}
            onClick={() => assign.mutate(selected)}
            className={btn}
          >
            {assign.isPending ? 'Adding…' : 'Add'}
          </button>
        </div>
        {error && <p className='mt-2 text-sm text-red-600'>{apiErrorMessage(error)}</p>}
      </div>
    </div>
  );
};

/** One person's access: their roles, plus single permissions on top. */
const EmployeeAccessPanel = ({ tree, roles }: { tree: PermissionGroupNode[]; roles: Role[] }) => {
  const queryClient = useQueryClient();
  const [employeeId, setEmployeeId] = useState('');
  const [draft, setDraft] = useState<AccessSelection | null>(null);
  const { data: employees } = useQuery({ queryKey: ['employees'], queryFn: employeesApi.list });
  const access = useQuery({
    queryKey: ['employee-access', employeeId],
    queryFn: () => accessApi.employeeAccess(employeeId),
    enabled: !!employeeId,
  });

  const roleIds = new Set(roles.map((r) => r.id));
  const current = draft ?? access.data ?? EMPTY;
  const heldRoles = current.groupIds.filter((id) => roleIds.has(id));
  // The tree edits feature groups and single permissions; roles are the checkboxes above it.
  const treeValue = {
    groupIds: current.groupIds.filter((id) => !roleIds.has(id)),
    permissionIds: current.permissionIds,
  };

  const save = useMutation({
    mutationFn: () => accessApi.replaceEmployeeAccess(employeeId, current),
    onSuccess: (data) => {
      setDraft(null);
      queryClient.setQueryData(['employee-access', employeeId], data);
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      queryClient.invalidateQueries({ queryKey: ['role-holders'] });
    },
  });

  const bypass = access.data?.isOwner || access.data?.isSuperadmin;
  return (
    <div className='rounded-xl border border-slate-200 bg-white p-5'>
      <h2 className='text-lg font-semibold text-slate-800'>One person’s access</h2>
      <p className='mt-1 text-sm text-slate-500'>
        Their roles, plus anything extra just for them. Saving replaces what they have, and it
        applies on their next request.
      </p>
      <select
        aria-label='Person'
        value={employeeId}
        onChange={(e) => {
          setEmployeeId(e.target.value);
          setDraft(null);
        }}
        className='mt-3 w-full rounded-md border border-slate-300 px-3 py-2 text-sm sm:w-96'
      >
        <option value=''>Choose a person…</option>
        {(employees ?? [])
          .filter((e) => e.status !== 'inactive')
          .map((e) => (
            <option key={e.id} value={e.id}>
              {e.name} ({e.employeeCode})
            </option>
          ))}
      </select>

      {access.error && <QueryError error={access.error} />}
      {access.data && bypass && (
        <p className='mt-3 text-sm text-slate-600'>
          {access.data.isOwner ? 'The Admin' : 'A SuperAdmin'} holds every permission; there is
          nothing to give.
        </p>
      )}
      {access.data && !bypass && (
        <div className='mt-4 space-y-4'>
          <div>
            <h3 className='text-xs font-semibold uppercase tracking-wide text-slate-500'>Roles</h3>
            <div className='mt-1 flex flex-wrap gap-x-5 gap-y-1'>
              {roles.map((r) => (
                <label key={r.id} className='flex items-center gap-2 text-sm text-slate-700'>
                  <input
                    type='checkbox'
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
                  {r.name}
                </label>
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
            Right now they hold {access.data.effective.length} permission
            {access.data.effective.length === 1 ? '' : 's'} in all.
          </p>
          {save.error && <p className='text-sm text-red-600'>{apiErrorMessage(save.error)}</p>}
          <div className='flex gap-2'>
            <button
              type='button'
              disabled={!draft || save.isPending}
              onClick={() => save.mutate()}
              className={btn}
            >
              {save.isPending ? 'Saving…' : 'Save access'}
            </button>
            {draft && (
              <button type='button' onClick={() => setDraft(null)} className={btnGhost}>
                Discard changes
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Roles & access (docs/permissions-migration-plan.md). Every action is a permission; roles
 * bundle them. The Employee role (the self-service basics) is given to every new employee
 * automatically. Changes apply on the person's next request, nobody changes their own
 * access, and the audit log records every change — all enforced by the server.
 */
const RolesAccessPage = () => {
  const [editing, setEditing] = useState<{ role?: Role; copyOf?: Role } | null>(null);
  // Remount the editor each time it opens so its state starts from the seed.
  const [version, setVersion] = useState(0);
  const open = (next: { role?: Role; copyOf?: Role }) => {
    setEditing(next);
    setVersion((v) => v + 1);
  };

  const roles = useQuery({ queryKey: ['roles'], queryFn: accessApi.listRoles });
  const tree = useQuery({ queryKey: ['permission-tree'], queryFn: accessApi.hierarchy });

  if (roles.isLoading || tree.isLoading) return <p className='text-sm text-slate-500'>Loading…</p>;
  if (roles.error || tree.error) return <QueryError error={roles.error ?? tree.error} />;
  const groups = tree.data ?? [];
  const list = roles.data ?? [];

  return (
    <div className='space-y-4'>
      <div className='flex items-center justify-between'>
        <h1 className='text-2xl font-semibold text-slate-800'>Roles &amp; access</h1>
        <button type='button' onClick={() => open({})} className={btn}>
          New role
        </button>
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
