import { useMemo, useState } from 'react';

import type { Department } from '@typeDefs/services/api/departments.api.service.type';
import type { Employee } from '@typeDefs/services/api/employees.api.service.type';
import PageTabs from '@components/Common/Tabs/PageTabs.component';
import { MembersModal, UnitModal } from '@components/Hrbp/Departments/UnitModals.component';
import {
  IconButton,
  LinkButton,
  PrimaryButton,
  SecondaryButton,
} from '@components/Common/Buttons/Buttons.component';
import SelectField from '@components/Common/Form/SelectField.component';
import { ListSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import { homeUnits } from '@utils/departments';
import { KIND_LABEL } from '@constants/Common/departments.constants';
import { apiErrorMessage } from '@utils/apiError';
import QueryError from '@components/Common/Utilities/QueryError.component';
import { usePlaceInDepartment } from '@hooks/Hrbp/Departments/mutation/usePlaceInDepartment.hook';
import { useDepartments } from '@hooks/Hrbp/Departments/query/useDepartments.hook';
import { useEmployees } from '@hooks/Hrbp/People/query/useEmployees.hook';
import type { Tab, Open, UnitNode } from '@typeDefs/pages/Hrbp/Departments/Departments.page.type';

/**
 * The tree from parent links (department_relationship), loop-safe like the org chart: walk from
 * the tops with a seen-set; any unit never reached sits in a parent loop and
 * is reported, not dropped.
 */
const buildTree = (all: Department[]) => {
  const units = homeUnits(all);
  const ids = new Set(units.map((d) => d.id));
  const kids = new Map<string, Department[]>();
  for (const d of units) {
    if (d.parentId && ids.has(d.parentId)) {
      kids.set(d.parentId, [...(kids.get(d.parentId) ?? []), d]);
    }
  }
  const seen = new Set<string>();
  const toNode = (d: Department): UnitNode => {
    seen.add(d.id);
    const children = (kids.get(d.id) ?? [])
      .filter((c) => !seen.has(c.id))
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(toNode);
    return { unit: d, children, total: d.memberCount + children.reduce((n, c) => n + c.total, 0) };
  };
  const roots = units
    .filter((d) => !d.parentId || !ids.has(d.parentId))
    .sort((a, b) => a.kind.localeCompare(b.kind) || a.name.localeCompare(b.name))
    .map(toNode);
  return { roots, looped: units.filter((d) => !seen.has(d.id)) };
};

const kindChip = (d: Department) => (
  <span
    className={`rounded-full px-1.5 py-0.5 text-xs uppercase tracking-wide ${
      d.kind === 'division'
        ? 'bg-sky-50 text-sky-700'
        : d.kind === 'chapter'
          ? 'bg-violet-50 text-violet-700'
          : 'bg-slate-100 text-slate-500'
    }`}
  >
    {KIND_LABEL[d.kind]}
  </span>
);

const linkBtn = 'text-xs hover:underline';

const UnitRow = ({
  node,
  people,
  expanded,
  onToggle,
  onOpen,
}: {
  node: UnitNode;
  people: Employee[];
  expanded: Set<string>;
  onToggle: (id: string) => void;
  onOpen: (o: Open) => void;
}) => {
  const { unit } = node;
  const open = expanded.has(unit.id);
  const home = people.filter((p) => p.departmentId === unit.id);
  const canOpen = node.children.length > 0 || home.length > 0;
  return (
    <div>
      <div className='flex flex-wrap items-center gap-2 py-1.5'>
        {canOpen ? (
          <IconButton
            onClick={() => onToggle(unit.id)}
            className='flex h-5 w-5 shrink-0 items-center justify-center rounded border border-slate-300 text-xs text-slate-500 hover:bg-slate-50'
            aria-label={open ? 'Collapse' : 'Expand'}
          >
            {open ? '−' : '+'}
          </IconButton>
        ) : (
          <span className='h-5 w-5 shrink-0' />
        )}
        <span className='font-medium text-slate-800'>{unit.name}</span>
        {kindChip(unit)}
        <span className='text-xs text-slate-500'>
          {unit.memberCount} {unit.memberCount === 1 ? 'person' : 'people'}
          {node.total > unit.memberCount && ` · ${node.total} with sub-units`}
        </span>
        <span className='ml-auto flex gap-3'>
          <LinkButton className={linkBtn} onClick={() => onOpen({ kind: 'members', unit })}>
            Members
          </LinkButton>
          <LinkButton className={linkBtn} onClick={() => onOpen({ kind: 'unit', unit })}>
            Edit
          </LinkButton>
        </span>
      </div>
      {open && (
        <div className='ml-2.5 space-y-1 border-l border-slate-200 pl-4'>
          {home.length > 0 && (
            <p className='py-1 text-xs text-slate-500'>{home.map((p) => p.name).join(', ')}</p>
          )}
          {node.children.map((c) => (
            <UnitRow
              key={c.unit.id}
              node={c}
              people={people}
              expanded={expanded}
              onToggle={onToggle}
              onOpen={onOpen}
            />
          ))}
        </div>
      )}
    </div>
  );
};

/** One unplaced person, with a one-click home picker. */
const UnplacedRow = ({ person, units }: { person: Employee; units: Department[] }) => {
  const [departmentId, setDepartmentId] = useState('');
  const { placeInDepartment, isPlacing, placeError } = usePlaceInDepartment();
  return (
    <li className='flex flex-wrap items-center gap-2 py-1.5'>
      <span className='min-w-40 text-sm text-slate-800'>{person.name}</span>
      <span className='text-xs text-slate-500'>{person.designationName}</span>
      <span className='ml-auto flex gap-2'>
        <SelectField
          aria-label={`Department for ${person.name}`}
          selectClassName='px-2 py-1'
          value={departmentId}
          onChange={(e) => setDepartmentId(e.target.value)}
        >
          <option value=''>Pick a department…</option>
          {units.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </SelectField>
        <PrimaryButton
          size='sm'
          className='text-sm font-normal hover:bg-brand-700'
          onClick={() => placeInDepartment({ employeeId: person.id, departmentId })}
          disabled={!departmentId}
          loading={isPlacing}
        >
          Place
        </PrimaryButton>
      </span>
      {placeError && (
        <span className='w-full text-xs text-red-600'>{apiErrorMessage(placeError)}</span>
      )}
    </li>
  );
};

/**
 * Departments: the tree of divisions and departments (department_relationship)
 * with cross-department chapters, and who is assigned where. Separate from the reporting line (Org structure).
 */
const DepartmentsPage = () => {
  const [tab, setTab] = useState<Tab>('tree');
  const [open, setOpen] = useState<Open | null>(null);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const { departments, isLoadingDepartments, departmentsError } = useDepartments();
  const { employees, isLoadingEmployees, employeesError } = useEmployees();

  const all = useMemo(() => departments ?? [], [departments]);
  const tree = useMemo(() => buildTree(all), [all]);
  const people = useMemo(
    () => (employees ?? []).filter((p) => p.status !== 'inactive'),
    [employees],
  );
  const chapters = all.filter((d) => d.kind === 'chapter');
  const homes = homeUnits(all);
  const homeIds = new Set(homes.map((d) => d.id));
  // The Admin account (top of the reporting tree) is the company, not a person to place.
  const unplaced = people.filter(
    (p) => p.reportsTo !== null && (!p.departmentId || !homeIds.has(p.departmentId)),
  );

  if (isLoadingDepartments || isLoadingEmployees) {
    return <ListSkeleton rows={8} label='Loading departments' />;
  }
  const error = departmentsError ?? employeesError;
  if (error) return <QueryError error={error} />;

  const allIds = (nodes: UnitNode[]): string[] =>
    nodes.flatMap((n) => [n.unit.id, ...allIds(n.children)]);
  const count = (k: Department['kind']) => all.filter((d) => d.kind === k).length;

  return (
    <div className='w-full space-y-4'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <div>
          <h1 className='text-2xl font-semibold text-slate-800'>Departments</h1>
          <p className='text-sm text-slate-500'>
            Where people sit, separate from who they report to (Org structure).
          </p>
        </div>
        <PrimaryButton
          className='hover:bg-brand-700'
          onClick={() => setOpen({ kind: 'unit', unit: null })}
        >
          Add a unit
        </PrimaryButton>
      </div>

      <div className='flex flex-wrap gap-4 text-sm text-slate-600'>
        <span>
          <span className='font-semibold text-slate-800'>{count('division')}</span> divisions
        </span>
        <span>
          <span className='font-semibold text-slate-800'>{count('department')}</span> departments
        </span>
        <span>
          <span className='font-semibold text-slate-800'>{chapters.length}</span> chapters
        </span>
        <span>
          <span className='font-semibold text-slate-800'>{unplaced.length}</span> people in no
          department
        </span>
      </div>

      {tree.looped.length > 0 && (
        <p className='rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800'>
          These units sit under each other in a loop and never reach the top:{' '}
          {tree.looped.map((d) => d.name).join(', ')}. Edit one and move it to the top level.
        </p>
      )}

      <PageTabs<Tab>
        tabs={[
          { key: 'tree', label: 'Divisions & departments' },
          { key: 'chapters', label: 'Chapters' },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'tree' && (
        <>
          <div className='rounded-xl border border-slate-200 bg-white p-5'>
            <div className='mb-2 flex justify-end gap-2'>
              <SecondaryButton
                size='sm'
                className='py-1.5'
                onClick={() => setExpanded(new Set(allIds(tree.roots)))}
              >
                Expand all
              </SecondaryButton>
              <SecondaryButton size='sm' className='py-1.5' onClick={() => setExpanded(new Set())}>
                Collapse all
              </SecondaryButton>
            </div>
            {tree.roots.length === 0 ? (
              <p className='text-sm text-slate-500'>No departments yet, add the first one.</p>
            ) : (
              tree.roots.map((n) => (
                <UnitRow
                  key={n.unit.id}
                  node={n}
                  people={people}
                  expanded={expanded}
                  onOpen={setOpen}
                  onToggle={(id) =>
                    setExpanded((prev) => {
                      const next = new Set(prev);
                      if (next.has(id)) next.delete(id);
                      else next.add(id);
                      return next;
                    })
                  }
                />
              ))
            )}
          </div>

          {unplaced.length > 0 && (
            <div className='rounded-xl border border-amber-200 bg-white p-5'>
              <h2 className='text-sm font-semibold text-slate-800'>
                In no department ({unplaced.length})
              </h2>
              <p className='text-xs text-slate-500'>
                Department-wide access, the department filter and hiring all need an assigned
                department.
              </p>
              <ul className='mt-2 divide-y divide-slate-100'>
                {unplaced.map((p) => (
                  <UnplacedRow key={p.id} person={p} units={homes} />
                ))}
              </ul>
            </div>
          )}
        </>
      )}

      {tab === 'chapters' && (
        <div className='space-y-3'>
          <p className='text-sm text-slate-500'>
            Chapters are cross-department labels (e.g. Quality, Safety). They sit outside the tree,
            have no head and no assigned members, and change nobody’s access or approvals.
          </p>
          {chapters.length === 0 ? (
            <div className='rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500'>
              No chapters yet. Use “Add a unit” and pick Chapter.
            </div>
          ) : (
            <div className='grid gap-3 md:grid-cols-2'>
              {chapters.map((c) => (
                <div
                  key={c.id}
                  className='flex items-start justify-between gap-2 rounded-xl border border-slate-200 bg-white p-4'
                >
                  <p className='font-medium text-slate-800'>{c.name}</p>
                  <LinkButton
                    className={linkBtn}
                    onClick={() => setOpen({ kind: 'unit', unit: c })}
                  >
                    Edit
                  </LinkButton>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {open?.kind === 'unit' && (
        <UnitModal unit={open.unit} all={all} onClose={() => setOpen(null)} />
      )}
      {open?.kind === 'members' && (
        <MembersModal
          unit={all.find((d) => d.id === open.unit.id) ?? open.unit}
          all={all}
          people={employees ?? []}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  );
};

export default DepartmentsPage;
