import { useState, type FormEvent, type ReactNode } from 'react';

import type { Department, UnitKind } from '@typeDefs/services/api/departments.api.service.type';
import type { Employee } from '@typeDefs/services/api/employees.api.service.type';
import { homeUnits } from '@utils/departments';
import { KIND_LABEL } from '@constants/Common/departments.constants';
import { apiErrorMessage } from '@utils/apiError';
import {
  IconButton,
  PrimaryButton,
  SecondaryButton,
  TabButton,
} from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import SelectField from '@components/Common/Form/SelectField.component';
import ModalShell from '@components/Common/Utilities/ModalShell.component';
import { usePlaceInDepartment } from '@hooks/Hrbp/Departments/mutation/usePlaceInDepartment.hook';
import { useSaveUnit } from '@hooks/Hrbp/Departments/mutation/useSaveUnit.hook';

const labelClass = 'block text-xs font-medium text-slate-600';
/** The darker hover this page's primary buttons use. */
const primaryHover = 'hover:bg-brand-700';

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
        <IconButton
          onClick={onClose}
          className='h-auto w-auto hover:bg-transparent hover:text-slate-600'
          aria-label='Close'
        >
          ✕
        </IconButton>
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
  const [name, setName] = useState(unit?.name ?? '');
  const [kind, setKind] = useState<UnitKind>(unit?.kind ?? 'department');
  const [parentId, setParentId] = useState(unit?.parentId ?? '');

  const blocked = unit ? subtreeIds(all, unit.id) : new Set<string>();
  const parents = homeUnits(all).filter((d) => !blocked.has(d.id));

  const { saveUnit, isSavingUnit, saveUnitError } = useSaveUnit();

  const unchanged =
    unit !== null &&
    name.trim() === unit.name &&
    kind === unit.kind &&
    (kind === 'chapter' ? null : parentId || null) === unit.parentId;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!unchanged) saveUnit({ unit, name, kind, parentId }, { onSuccess: () => onClose() });
  };

  return (
    <Shell title={unit ? `Edit ${unit.name}` : 'Add a unit'} onClose={onClose}>
      <form onSubmit={onSubmit} className='space-y-4'>
        <InputField
          label='Name'
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={80}
          required
        />
        <div className='space-y-1'>
          <span className={labelClass}>Kind</span>
          <div className='flex gap-2'>
            {(['division', 'department', 'chapter'] as const).map((k) => (
              <TabButton
                key={k}
                active={kind === k}
                onClick={() => setKind(k)}
                className={`border px-3 py-1.5 font-normal ${
                  kind === k
                    ? 'border-brand-600 bg-brand-50 text-brand-700'
                    : 'border-slate-300 bg-transparent text-slate-600 hover:bg-slate-50'
                }`}
              >
                {KIND_LABEL[k]}
              </TabButton>
            ))}
          </div>
          <p className='text-xs text-slate-500'>
            {kind === 'chapter'
              ? 'A chapter is a cross-department label (e.g. Quality). It sits outside the tree, has no head, and nobody is assigned to it.'
              : 'Divisions and departments are what people are assigned to. A division usually holds departments.'}
          </p>
        </div>
        {kind !== 'chapter' && (
          <SelectField
            label='Sits under'
            value={parentId}
            onChange={(e) => setParentId(e.target.value)}
            placeholder='Top level'
            hint={
              unit && blocked.size > 1
                ? 'Its own sub-units are left out, so the tree can’t loop.'
                : undefined
            }
          >
            {parents.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({KIND_LABEL[d.kind].toLowerCase()})
              </option>
            ))}
          </SelectField>
        )}
        <ErrorLine error={saveUnitError} />
        <div className='flex justify-end gap-2'>
          <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
          <PrimaryButton
            type='submit'
            disabled={unchanged || !name.trim()}
            loading={isSavingUnit}
            loadingLabel='Saving…'
            className={primaryHover}
          >
            {unit ? 'Save changes' : 'Add unit'}
          </PrimaryButton>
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
  const [homeId, setHomeId] = useState('');
  const isChapter = unit.kind === 'chapter';
  const current = people.filter((p) => p.status !== 'inactive');
  const home = current.filter((p) => p.departmentId === unit.id);
  const nameOf = (id: string | null) => (id ? (all.find((d) => d.id === id)?.name ?? null) : null);

  const { placeInDepartment, isPlacing: isMoving, placeError: moveError } = usePlaceInDepartment();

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
              placeInDepartment(
                { employeeId: homeId, departmentId: unit.id },
                { onSuccess: () => setHomeId('') },
              );
            }}
            className='flex gap-2'
          >
            <SelectField
              aria-label='Move someone here'
              className='flex-1'
              value={homeId}
              onChange={(e) => setHomeId(e.target.value)}
              placeholder='Move someone here…'
            >
              {current
                .filter((p) => p.departmentId !== unit.id)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}, {nameOf(p.departmentId) ?? 'no department'}
                  </option>
                ))}
            </SelectField>
            <PrimaryButton
              type='submit'
              disabled={!homeId}
              loading={isMoving}
              className={primaryHover}
            >
              Move
            </PrimaryButton>
          </form>
          {moving && (
            <p className='text-xs text-amber-700'>
              {moving.name} moves from {nameOf(moving.departmentId) ?? 'no department'} to{' '}
              {unit.name}. Anyone with department-wide access now sees them in {unit.name} instead.
            </p>
          )}
          <ErrorLine error={moveError} />
        </section>
      )}

      <div className='flex justify-end'>
        <SecondaryButton onClick={onClose}>Done</SecondaryButton>
      </div>
    </Shell>
  );
};
