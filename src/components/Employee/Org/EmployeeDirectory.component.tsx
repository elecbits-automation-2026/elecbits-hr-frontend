import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import type { Me } from '@typeDefs/services/api/me.api.service.type';
import type { DirectoryEmployee } from '@typeDefs/services/api/organizations.api.service.type';
import QueryError from '@components/Common/Utilities/QueryError.component';
import { LinkButton, SecondaryButton } from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import SelectField from '@components/Common/Form/SelectField.component';
import { CardListSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import PersonAvatar from '@components/Employee/Org/PersonAvatar.component';
import { PERMISSIONS } from '@constants/Common/auth/permissions.generated';
import { orgEmployeeRoute } from '@constants/Common/navigation/routes.constants';
import { ORG_DIRECTORY_PAGE_SIZE } from '@constants/Employee/org.constants';
import { useOrgDepartments } from '@hooks/Employee/Org/query/useOrgDepartments.hook';
import { useOrgDirectory } from '@hooks/Employee/Org/query/useOrgDirectory.hook';
import { homeUnits } from '@utils/departments';
import { holds, inPortal } from '@utils/sections';

const SEARCH_DELAY_MS = 300;

const Fact = ({ label, value }: { label: string; value: string | null }) => (
  <p className='truncate text-sm text-slate-500' title={value ?? undefined}>
    {label} : <span className='text-slate-800'>{value ?? '-'}</span>
  </p>
);

const PersonCard = ({ person, to }: { person: DirectoryEmployee; to: string }) => (
  <Link
    to={to}
    className='flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 hover:border-brand-500'
  >
    <PersonAvatar person={person} className='h-20 w-20 text-2xl' />
    <div className='min-w-0 flex-1 space-y-1'>
      <p className='truncate font-medium text-slate-800'>{person.name}</p>
      <p className='truncate pb-1 text-sm text-slate-600'>{person.designation ?? '-'}</p>
      <Fact label='Department' value={person.department} />
      <Fact label='Location' value={person.location} />
      <Fact label='Email' value={person.email} />
    </div>
  </Link>
);

/**
 * Everyone in the organization as cards, a page at a time. The search, department and page
 * live in the URL, so coming back from a person lands on the same list.
 */
const EmployeeDirectory = ({ me }: { me: Me }) => {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const departmentId = params.get('department') ?? '';
  const page = Math.max(1, Math.floor(Number(params.get('page'))) || 1);

  const patch = (changes: Record<string, string>, replace = false) => {
    // Read the live URL: a delayed search must not undo a filter picked meanwhile.
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next, { replace });
  };

  // The box follows the URL, and the URL follows the box once typing pauses.
  const [draft, setDraft] = useState(q);
  const [shownQ, setShownQ] = useState(q);
  if (q !== shownQ) {
    setShownQ(q);
    setDraft(q);
  }
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const type = (value: string) => {
    setDraft(value);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => patch({ q: value, page: '' }, true), SEARCH_DELAY_MS);
  };

  const search = q.trim();
  const {
    directory: list,
    isLoadingDirectory,
    directoryError,
    isPreviousDirectoryPage,
  } = useOrgDirectory(me.organizationId, { search, departmentId, page });
  const canFilter = holds(me, PERMISSIONS.DEPARTMENT.VIEW);
  const { departments } = useOrgDepartments(canFilter);

  const people = list?.employees ?? [];
  const total = list?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / ORG_DIRECTORY_PAGE_SIZE));
  const filtered = Boolean(search || departmentId);
  const clear = () => {
    window.clearTimeout(timer.current);
    setDraft('');
    patch({ q: '', department: '', page: '' });
  };

  return (
    <div className='space-y-4'>
      <div className='flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-4'>
        <InputField
          type='search'
          aria-label='Search by name, email, employee ID or job title'
          placeholder='Search by name, email, employee ID or job title'
          maxLength={100}
          value={draft}
          onChange={(e) => type(e.target.value)}
          className='min-w-56 flex-1'
        />
        {canFilter && (
          <SelectField
            aria-label='Department'
            value={departmentId}
            onChange={(e) => patch({ department: e.target.value, page: '' })}
            selectClassName='w-auto'
            placeholder='All departments'
            options={homeUnits(departments).map((d) => ({ value: d.id, label: d.name }))}
          />
        )}
        {filtered && (
          <SecondaryButton onClick={clear} className='px-3'>
            Clear
          </SecondaryButton>
        )}
        {list && (
          <span className='ml-auto text-sm text-slate-500'>
            Showing {people.length} of {total}
          </span>
        )}
      </div>

      {isLoadingDirectory && <CardListSkeleton label='Loading the directory' />}
      {directoryError && <QueryError error={directoryError} />}
      {list && people.length === 0 && (
        <p className='text-sm text-slate-500'>
          {total > 0
            ? 'There is nobody on this page.'
            : filtered
              ? 'Nobody matches your search.'
              : 'Nobody is in the directory yet.'}{' '}
          {total > 0 && (
            <LinkButton onClick={() => patch({ page: '' })} className='font-medium hover:underline'>
              Go to the first page
            </LinkButton>
          )}
        </p>
      )}

      {people.length > 0 && (
        <div className='grid gap-4 md:grid-cols-2 2xl:grid-cols-3'>
          {people.map((p) => (
            <PersonCard key={p.id} person={p} to={inPortal(me, orgEmployeeRoute(p.id))} />
          ))}
        </div>
      )}

      {people.length > 0 && pages > 1 && (
        <div className='flex items-center justify-end gap-2'>
          <SecondaryButton
            size='sm'
            disabled={page <= 1}
            onClick={() => patch({ page: page > 2 ? String(page - 1) : '' })}
            className='px-2.5'
          >
            ‹ Previous
          </SecondaryButton>
          <span className='px-1 text-xs text-slate-500'>
            Page {page} of {pages}
          </span>
          <SecondaryButton
            size='sm'
            disabled={page >= pages || isPreviousDirectoryPage}
            onClick={() => patch({ page: String(page + 1) })}
            className='px-2.5'
          >
            Next ›
          </SecondaryButton>
        </div>
      )}
    </div>
  );
};

export default EmployeeDirectory;
