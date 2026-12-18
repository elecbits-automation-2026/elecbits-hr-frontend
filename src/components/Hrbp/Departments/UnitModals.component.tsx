import { useState, type FormEvent, type ReactNode } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { Department, Employee, UnitKind } from '@app-types/api.types';
import { departmentsApi, homeUnits, KIND_LABEL } from '@services/api/departments.api';
import { employeesApi } from '@services/api/employees.api';
import { apiErrorMessage } from '@utils/apiError';
import ModalShell from '@components/Common/Utilities/ModalShell.component';

const inputClass = 'w-full rounded-md border border-slate-300 px-3 py-2 text-sm';
const labelClass = 'block text-xs font-medium text-slate-600';
const primaryBtn =
  'rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50';
const secondaryBtn =
  'rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50';

/** Everything the page caches about units, refreshed after any change. */
const useInvalidate = () => {
  const queryClient = useQueryClient();
  return () => {
    for (const key of ['departments', 'employees', 'employees-incomplete']) {
      queryClient.invalidateQueries({ queryKey: [key] });
    }
  };
};

const Shell = ({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) => (
  <ModalShell onClose={onClose}>
    <div className='max-h-full w-full max-w-lg space-y-4 overflow-y-auto rounded-xl bg-white p-6 shadow-lg'>
      <div className='flex items-start justify-between gap-4'>
        <h2 className='text-lg font-semibold text-slate-800'>{title}</h2>
        <button
          type='button'
          onClick={onClose}
          className='text-slate-500 hover:text-slate-600'
          aria-label='Close'
        >
          ✕
        </button>
      </div>
      {children}
    </div>
  </ModalShell>
);

const ErrorLine = ({ error }: { error: unknown }) =>
  error ? <p className='text-sm text-red-600'>{apiErrorMessage(error)}</p> : null;

/** Ids of the unit and everything below it, never offered as its new parent. */
const subtreeIds = (all: Department[], id: string): Set<string> => {
  const out = new Set([id]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const d of all) {
      if (d.parentId && out.has(d.parentId) && !out.has(d.id)) {
        out.add(d.id);
        grew = true;
      }
    }
  }
  return out;
};

/**
 * Add or edit a unit: name, kind and where it sits. A chapter sits outside the
 * tree (no parent); only an empty unit can become one, the backend says why
 * when it can't. Moving a unit never changes anyone's access.
 */
export const UnitModal = ({
  unit,
  all,
  onClose,
}: {
  unit: Department | null;
  all: Department[];
  onClose: () => void;
}) => {
  const invalidate = useInvalidate();
  const [name, setName] = useState(unit?.name ?? '');
  const [kind, setKind] = useState<UnitKind>(unit?.kind ?? 'department');
  const [parentId, setParentId] = useState(unit?.parentId ?? '');

  const blocked = unit ? subtreeIds(all, unit.id) : new Set<string>();
  const parents = homeUnits(all).filter((d) => !blocked.has(d.id));

  const save = useMutation({
    mutationFn: () => {
      const parent = kind === 'chapter' ? null : parentId || null;
      if (!unit) {
        return departmentsApi.create({ name: name.trim(), kind, parentId: parent ?? undefined });
      }
      return departmentsApi.update(unit.id, {
        ...(name.trim() !== unit.name ? { name: name.trim() } : {}),
        ...(kind !== unit.kind ? { kind } : {}),
        ...(parent !== unit.parentId ? { parentId: parent } : {}),
      });
    },
    onSuccess: () => {
      invalidate();
      onClose();
    },
  });

  const unchanged =
    unit !== null &&
    name.trim() === unit.name &&
    kind === unit.kind &&
    (kind === 'chapter' ? null : parentId || null) === unit.parentId;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!unchanged) save.mutate();
  };

  return (
    <Shell title={unit ? `Edit ${unit.name}` : 'Add a unit'} onClose={onClose}>
      <form onSubmit={onSubmit} className='space-y-4'>
        <label className='block space-y-1'>
          <span className={labelClass}>Name</span>
          <input
            className={inputClass}
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={80}
            required
            autoFocus
          />
        </label>
        <div className='space-y-1'>
          <span className={labelClass}>Kind</span>
          <div className='flex gap-2'>
            {(['division', 'department', 'chapter'] as const).map((k) => (
              <button
                key={k}
                type='button'
                onClick={() => setKind(k)}
                className={`rounded-md border px-3 py-1.5 text-sm ${
                  kind === k
                    ? 'border-brand-600 bg-brand-50 text-brand-700'
                    : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {KIND_LABEL[k]}
              </button>
            ))}
          </div>
          <p className='text-xs text-slate-500'>
            {kind === 'chapter'
              ? 'A chapter is a cross-department label (e.g. Quality). It sits outside the tree, has no head, and nobody is assigned to it.'
              : 'Divisions and departments are what people are assigned to. A division usually holds departments.'}
          </p>
        </div>
        {kind !== 'chapter' && (
          <label className='block space-y-1'>
            <span className={labelClass}>Sits under</span>
            <select
              className={inputClass}
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
            >
              <option value=''>Top level</option>
              {parents.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({KIND_LABEL[d.kind].toLowerCase()})
                </option>
              ))}
            </select>
            {unit && blocked.size > 1 && (
              <p className='text-xs text-slate-500'>
                Its own sub-units are left out, so the tree can’t loop.
              </p>
            )}
          </label>
        )}
        <ErrorLine error={save.error} />
        <div className='flex justify-end gap-2'>
          <button type='button' onClick={onClose} className={secondaryBtn}>
            Cancel
          </button>
          <button
            type='submit'
            disabled={save.isPending || unchanged || !name.trim()}
            className={primaryBtn}
          >
            {save.isPending ? 'Saving…' : unit ? 'Save changes' : 'Add unit'}
          </button>
        </div>
      </form>
    </Shell>
  );
};

/**
 * Who is assigned to a unit. People are moved here through their record
 * (employees.department_id), that DOES move their department-wide access and
 * approvals. A chapter has no assigned members.
 */
export const MembersModal = ({
  unit,
  all,
  people,
  onClose,
}: {
  unit: Department;
  all: Department[];
  people: Employee[];
  onClose: () => void;
}) => {
  const invalidate = useInvalidate();
  const [homeId, setHomeId] = useState('');
  const isChapter = unit.kind === 'chapter';
  const current = people.filter((p) => p.status !== 'inactive');
  const home = current.filter((p) => p.departmentId === unit.id);
  const nameOf = (id: string | null) => (id ? (all.find((d) => d.id === id)?.name ?? null) : null);

  const moveHere = useMutation({
    mutationFn: () => employeesApi.update(homeId, { departmentId: unit.id }),
    onSuccess: () => {
      setHomeId('');
      invalidate();
    },
  });

  const moving = current.find((p) => p.id === homeId);

  return (
    <Shell title={`${unit.name}, members`} onClose={onClose}>
      {isChapter ? (
        <p className='text-sm text-slate-500'>
          A chapter has no assigned members, people are assigned to a division or department.
        </p>
      ) : (
        <section className='space-y-2'>
          <h3 className='text-sm font-semibold text-slate-700'>
            Assigned members <span className='font-normal text-slate-500'>({home.length})</span>
          </h3>
          {home.length === 0 ? (
            <p className='text-sm text-slate-500'>Nobody is assigned to this unit yet.</p>
          ) : (
            <ul className='divide-y divide-slate-100 rounded-md border border-slate-200 text-sm'>
              {home.map((p) => (
                <li key={p.id} className='flex justify-between gap-2 px-3 py-1.5'>
                  <span className='text-slate-800'>{p.name}</span>
                  <span className='truncate text-xs text-slate-500'>{p.designationName}</span>
                </li>
              ))}
            </ul>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              moveHere.mutate();
            }}
            className='flex gap-2'
          >
            <select
              aria-label='Move someone here'
              className={inputClass}
              value={homeId}
              onChange={(e) => setHomeId(e.target.value)}
            >
              <option value=''>Move someone here…</option>
              {current
                .filter((p) => p.departmentId !== unit.id)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}, {nameOf(p.departmentId) ?? 'no department'}
                  </option>
                ))}
            </select>
            <button type='submit' disabled={!homeId || moveHere.isPending} className={primaryBtn}>
              Move
            </button>
          </form>
          {moving && (
            <p className='text-xs text-amber-700'>
              {moving.name} moves from {nameOf(moving.departmentId) ?? 'no department'} to{' '}
              {unit.name}. Anyone with department-wide access now sees them in {unit.name} instead.
            </p>
          )}
          <ErrorLine error={moveHere.error} />
        </section>
      )}

      <div className='flex justify-end'>
        <button type='button' onClick={onClose} className={secondaryBtn}>
          Done
        </button>
      </div>
    </Shell>
  );
};
