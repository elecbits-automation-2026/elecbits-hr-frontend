import type { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import type { OrgEmployeePageProps } from '@typeDefs/pages/Employee/Org/OrgEmployee.page.type';
import type { DirectoryPersonLink } from '@typeDefs/services/api/organizations.api.service.type';
import QueryError from '@components/Common/Utilities/QueryError.component';
import { LinkButton } from '@components/Common/Buttons/Buttons.component';
import { DetailSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import PersonAvatar from '@components/Employee/Org/PersonAvatar.component';
import { ORG_ROUTE, orgEmployeeRoute } from '@constants/Common/navigation/routes.constants';
import { useMe } from '@hooks/Common/Navigation/query/useMe.hook';
import { useOrgEmployee } from '@hooks/Employee/Org/query/useOrgEmployee.hook';
import { inPortal } from '@utils/sections';
import { tenureOf } from '@utils/tenure';

const niceDate = (d: string) =>
  new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className='min-w-0'>
    <dt className='text-xs uppercase tracking-wide text-slate-500'>{label}</dt>
    <dd className='mt-1 text-sm text-slate-800'>{children}</dd>
  </div>
);

/** One colleague: work details, who they report to and who reports to them. */
const OrgEmployeePage = ({ employeeId }: OrgEmployeePageProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { me } = useMe();
  const organizationId = me?.organizationId ?? '';
  const {
    employee: person,
    isLoadingEmployee: isLoading,
    employeeError: error,
  } = useOrgEmployee(organizationId, employeeId, Boolean(me));

  if (!me) return null;
  // Back to the exact list or tree they came from; a shared link has nothing to go back to.
  const back = () =>
    location.key === 'default' ? navigate(inPortal(me, ORG_ROUTE)) : navigate(-1);
  const personLink = (p: DirectoryPersonLink) => (
    <Link
      to={inPortal(me, orgEmployeeRoute(p.id))}
      className='flex items-center gap-2 font-medium text-brand-600 hover:underline'
    >
      <PersonAvatar person={p} className='h-8 w-8 text-xs' />
      <span className='min-w-0 truncate'>{p.name}</span>
    </Link>
  );

  return (
    <div className='w-full space-y-4'>
      <LinkButton onClick={back} className='font-medium hover:underline'>
        ‹ Back
      </LinkButton>
      {isLoading && <DetailSkeleton label='Loading this person' />}
      {error && <QueryError error={error} />}
      {person && (
        <>
          <section className='overflow-hidden rounded-xl border border-slate-200 bg-white'>
            <div className='flex flex-wrap items-center gap-5 bg-linear-to-r from-brand-900 to-brand-500 p-6 text-white'>
              <PersonAvatar person={person} className='h-28 w-28 text-4xl' />
              <div className='min-w-0'>
                <h1 className='text-3xl font-semibold [overflow-wrap:anywhere]'>{person.name}</h1>
                <p className='mt-1'>{person.designation ?? 'No job title yet'}</p>
              </div>
            </div>
            <dl className='grid gap-5 border-b border-slate-200 p-6 sm:grid-cols-3'>
              <Field label='Email'>
                <a
                  href={`mailto:${person.email}`}
                  className='text-brand-600 [overflow-wrap:anywhere] hover:underline'
                >
                  {person.email}
                </a>
              </Field>
              <Field label='Location'>{person.location ?? '-'}</Field>
              <Field label='Employee ID'>{person.employeeCode}</Field>
            </dl>
            <dl className='grid gap-5 p-6 sm:grid-cols-3'>
              <Field label='Business unit'>{person.organization.name}</Field>
              <Field label='Department'>{person.department ?? '-'}</Field>
              <Field label='Reporting manager'>
                {person.reportingManager ? personLink(person.reportingManager) : '-'}
              </Field>
              <Field label='Joined on'>
                {person.dateOfJoining
                  ? `${niceDate(person.dateOfJoining)} (${tenureOf(person.dateOfJoining)})`
                  : '-'}
              </Field>
            </dl>
          </section>

          <section className='rounded-xl border border-slate-200 bg-white p-6'>
            <h2 className='font-semibold text-slate-800'>
              Direct reports
              {person.directReports.length > 0 && ` (${person.directReports.length})`}
            </h2>
            {person.directReports.length === 0 ? (
              <p className='mt-2 text-sm text-slate-500'>Nobody reports to {person.name}.</p>
            ) : (
              <ul className='mt-3 grid gap-3 text-sm sm:grid-cols-2 xl:grid-cols-3'>
                {person.directReports.map((r) => (
                  <li key={r.id} className='min-w-0'>
                    {personLink(r)}
                    <p className='truncate pl-10 text-xs text-slate-500'>{r.designation ?? '-'}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
};

export default OrgEmployeePage;
