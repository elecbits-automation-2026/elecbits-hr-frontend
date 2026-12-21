import { useMemo, useState } from 'react';

import { RowButton } from '@components/Common/Buttons/Buttons.component';
import CheckboxField from '@components/Common/Form/CheckboxField.component';
import InputField from '@components/Common/Form/InputField.component';
import type {
  AccessSelection,
  PermissionGroupNode,
  PermissionNode,
} from '@typeDefs/services/api/access.api.service.type';

/** Every permission under a group, sub-groups included. */
const leavesOf = (g: PermissionGroupNode): PermissionNode[] =>
  g.children.flatMap((c) => (c.type === 'group' ? leavesOf(c) : [c]));

/** Every group under a group (itself excluded). */
const subGroupsOf = (g: PermissionGroupNode): PermissionGroupNode[] =>
  g.children.flatMap((c) => (c.type === 'group' ? [c, ...subGroupsOf(c)] : []));

/**
 * The permission tree editor shared by the role editor and an employee's access. A group's
 * box gives the whole group (and stays in step as the catalogue grows); a permission's box
 * gives just that one. What a ticked group or a dependency already covers shows ticked and
 * locked, so the screen always reads as what the person will actually be able to do.
 */
const AccessTree = ({
  groups,
  value,
  onChange,
  readOnly = false,
}: {
  groups: PermissionGroupNode[];
  value: AccessSelection;
  onChange?: (next: AccessSelection) => void;
  readOnly?: boolean;
}) => {
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState('');

  const byKey = useMemo(() => {
    const map = new Map<string, PermissionNode>();
    for (const g of groups) for (const p of leavesOf(g)) map.set(p.key, p);
    return map;
  }, [groups]);

  // What the ticked groups and permissions add up to, dependencies included.
  const { coveredGroups, coveredPerms } = useMemo(() => {
    const groupIds = new Set(value.groupIds);
    const cg = new Set<string>();
    const cp = new Set<string>();
    const walk = (g: PermissionGroupNode, inherited: boolean) => {
      const on = inherited || groupIds.has(g.id);
      if (on) cg.add(g.id);
      for (const c of g.children) {
        if (c.type === 'group') walk(c, on);
        else if (on) cp.add(c.id);
      }
    };
    groups.forEach((g) => walk(g, false));
    value.permissionIds.forEach((id) => cp.add(id));
    const stack = [...cp];
    const keyById = new Map([...byKey.values()].map((p) => [p.id, p]));
    while (stack.length > 0) {
      const p = keyById.get(stack.pop()!);
      for (const dep of p?.dependsOn ?? []) {
        const d = byKey.get(dep);
        if (d && !cp.has(d.id)) {
          cp.add(d.id);
          stack.push(d.id);
        }
      }
    }
    return { coveredGroups: cg, coveredPerms: cp };
  }, [groups, value, byKey]);

  const toggleGroup = (g: PermissionGroupNode) => {
    if (!onChange) return;
    const inside = new Set([...subGroupsOf(g).map((s) => s.id)]);
    const perms = new Set(leavesOf(g).map((p) => p.id));
    const has = value.groupIds.includes(g.id);
    onChange({
      // Ticking a group replaces anything picked inside it; unticking clears it.
      groupIds: has
        ? value.groupIds.filter((id) => id !== g.id)
        : [...value.groupIds.filter((id) => !inside.has(id)), g.id],
      permissionIds: value.permissionIds.filter((id) => !perms.has(id)),
    });
  };

  const togglePerm = (p: PermissionNode) => {
    if (!onChange) return;
    const has = value.permissionIds.includes(p.id);
    onChange({
      groupIds: value.groupIds,
      permissionIds: has
        ? value.permissionIds.filter((id) => id !== p.id)
        : [...value.permissionIds, p.id],
    });
  };

  const q = query.trim().toLowerCase();
  const matches = (p: PermissionNode) =>
    !q || p.key.includes(q) || (p.description ?? '').toLowerCase().includes(q);

  const renderGroup = (g: PermissionGroupNode, depth: number): React.ReactNode => {
    const leaves = leavesOf(g);
    if (q && !leaves.some(matches)) return null;
    const direct = value.groupIds.includes(g.id);
    const covered = coveredGroups.has(g.id);
    const lockedByParent = covered && !direct;
    const held = leaves.filter((p) => coveredPerms.has(p.id)).length;
    const expanded = q !== '' || open.has(g.id);
    return (
      <div key={g.id} className={depth === 0 ? 'rounded-lg border border-slate-200' : 'mt-1'}>
        <div
          className='flex items-center gap-2 px-3 py-2'
          style={{ paddingLeft: depth === 0 ? undefined : `${depth * 1.25 + 0.75}rem` }}
        >
          <RowButton
            aria-label={expanded ? `Collapse ${g.name}` : `Expand ${g.name}`}
            onClick={() => {
              const next = new Set(open);
              if (next.has(g.id)) next.delete(g.id);
              else next.add(g.id);
              setOpen(next);
            }}
            className='w-4 text-xs text-slate-500'
          >
            {expanded ? '▾' : '▸'}
          </RowButton>
          <input
            type='checkbox'
            aria-label={`Everything in ${g.name}`}
            checked={covered}
            disabled={readOnly || lockedByParent}
            onChange={() => toggleGroup(g)}
          />
          <span className={depth === 0 ? 'font-semibold text-slate-800' : 'text-slate-700'}>
            {g.name}
          </span>
          <span className='text-xs text-slate-500'>
            {held}/{leaves.length}
          </span>
        </div>
        {expanded && (
          <div className='pb-2'>
            {g.children.map((c) =>
              c.type === 'group' ? (
                renderGroup(c, depth + 1)
              ) : matches(c) ? (
                <div
                  key={c.id}
                  className='py-1 pr-3'
                  style={{ paddingLeft: `${(depth + 1) * 1.25 + 1.75}rem` }}
                >
                  <CheckboxField
                    checked={coveredPerms.has(c.id)}
                    disabled={
                      readOnly || (coveredPerms.has(c.id) && !value.permissionIds.includes(c.id))
                    }
                    onChange={() => togglePerm(c)}
                    label={
                      <>
                        {c.description ?? c.key}
                        <span className='ml-2 font-mono text-xs text-slate-400'>{c.key}</span>
                      </>
                    }
                  />
                </div>
              ) : null,
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className='space-y-2'>
      <InputField
        aria-label='Find a permission'
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder='Find a permission (e.g. payslip, leave:approve)'
      />
      {groups.map((g) => renderGroup(g, 0))}
      <p className='text-xs text-slate-500'>
        {coveredPerms.size} permission{coveredPerms.size === 1 ? '' : 's'} in total, including what
        the ticked groups and their needs bring with them.
      </p>
    </div>
  );
};

export default AccessTree;
