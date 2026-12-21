import { useEffect, useRef, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';

import type { DirectoryEmployee, Me } from '@app-types/api.types';
import QueryError from '@components/Common/Utilities/QueryError.component';
import { PERMISSIONS } from '@constants/Common/auth/permissions.generated';
import { orgEmployeeRoute } from '@constants/Common/navigation/routes.constants';
import { departmentsApi, homeUnits } from '@services/api/departments.api';
import { organizationsApi } from '@services/api/organizations.api';
import { holds, inPortal } from '@utils/sections';

import PersonAvatar from './PersonAvatar.component';

const PAGE_SIZE = 12;
const SEARCH_DELAY_MS = 300;

const pagerBtn =
  'rounded-md border border-slate-300 px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-50 disabled:opacity-40';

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
  const list = useQuery({
    queryKey: ['org-directory', me.organizationId, search, departmentId, page],
    queryFn: () =>
      organizationsApi.listEmployees(me.organizationId, {
        q: search || undefined,
        departmentId: departmentId || undefined,
        page,
        pageSize: PAGE_SIZE,
      }),
    // Keep the current page on screen while the next one loads.
    placeholderData: keepPreviousData,
  });
  const canFilter = holds(me, PERMISSIONS.DEPARTMENT.VIEW);
  const departments = useQuery({
    queryKey: ['departments'],
    queryFn: departmentsApi.list,
    enabled: canFilter,
  });

  const people = list.data?.employees ?? [];
  const total = list.data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const filtered = Boolean(search || departmentId);
  const clear = () => {
    window.clearTimeout(timer.current);
    setDraft('');
    patch({ q: '', department: '', page: '' });
  };

  return (
    <div className='space-y-4'>
      <div className='flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-4'>
        <input
          type='search'
          aria-label='Search by name, email, employee ID or job title'
          placeholder='Search by name, email, employee ID or job title'
          maxLength={100}
          value={draft}
          onChange={(e) => type(e.target.value)}
          className='min-w-56 flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm'
        />
        {canFilter && (
          <select
            aria-label='Department'
            value={departmentId}
            onChange={(e) => patch({ department: e.target.value, page: '' })}
            className='rounded-md border border-slate-300 px-3 py-2 text-sm'
          >
            <option value=''>All departments</option>
            {homeUnits(departments.data).map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        )}
        {filtered && (
          <button
            type='button'
            onClick={clear}
            className='rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50'
          >
            Clear
          </button>
        )}
        {list.data && (
          <span className='ml-auto text-sm text-slate-500'>
            Showing {people.length} of {total}
          </span>
        )}
      </div>

      {list.isLoading && <p className='text-sm text-slate-500'>Loading…</p>}
      {list.error && <QueryError error={list.error} />}
      {list.data && people.length === 0 && (
        <p className='text-sm text-slate-500'>
          {total > 0
            ? 'There is nobody on this page.'
            : filtered
              ? 'Nobody matches your search.'
              : 'Nobody is in the directory yet.'}{' '}
          {total > 0 && (
            <button
              type='button'
              onClick={() => patch({ page: '' })}
              className='font-medium text-brand-600 hover:underline'
            >
              Go to the first page
            </button>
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
          <button
            type='button'
            disabled={page <= 1}
            onClick={() => patch({ page: page > 2 ? String(page - 1) : '' })}
            className={pagerBtn}
          >
            ‹ Previous
          </button>
          <span className='px-1 text-xs text-slate-500'>
            Page {page} of {pages}
          </span>
          <button
            type='button'
            disabled={page >= pages || list.isPlaceholderData}
            onClick={() => patch({ page: String(page + 1) })}
            className={pagerBtn}
          >
            Next ›
          </button>
        </div>
      )}
    </div>
  );
};

export default EmployeeDirectory;
