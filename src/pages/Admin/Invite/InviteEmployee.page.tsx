import { useId, useState, type FormEvent } from 'react';

import type {
  Employee,
  EmployeeWithClaim,
} from '@typeDefs/services/api/employees.api.service.type';
import { PrimaryButton, SecondaryButton } from '@components/Common/Buttons/Buttons.component';
import CheckboxField from '@components/Common/Form/CheckboxField.component';
import { FieldFrame } from '@components/Common/Form/FieldFrame.component';
import InputField from '@components/Common/Form/InputField.component';
import SelectField from '@components/Common/Form/SelectField.component';
import DesignationSelect from '@components/Common/OrgLists/DesignationSelect.component';
import LocationSelect from '@components/Common/OrgLists/LocationSelect.component';
import { ROLE_KEYS } from '@constants/Common/auth/permissions.generated';
import { CONTROL_CLASS, LABEL_CLASS } from '@constants/Common/ui/form.constants';
import { useRoles } from '@hooks/Admin/Access/query/useRoles.hook';
import { useEmployees } from '@hooks/Admin/Access/query/useEmployees.hook';
import { useInviteEmployee } from '@hooks/Admin/Invite/mutation/useInviteEmployee.hook';
import { useIssueClaimLink } from '@hooks/Admin/Invite/mutation/useIssueClaimLink.hook';
import { useDepartments } from '@hooks/Admin/Invite/query/useDepartments.hook';
import { apiErrorMessage } from '@utils/apiError';
import { homeUnits } from '@utils/departments';

/**
 * The claim instructions the admin sends until the mailer exists. The link
 * carries the SINGLE-USE invite token, without it the record cannot be
 * claimed, and this is the only moment the token is ever shown.
 */
const claimUrl = (token: string) => `${window.location.origin}/auth?claim=${token}`;

const inviteLink = (employee: EmployeeWithClaim) =>
  employee.claim ? claimUrl(employee.claim.token) : `${window.location.origin}/auth`;

const inviteText = (employee: EmployeeWithClaim) => {
  const link = inviteLink(employee);
  const expiry = employee.claim
    ? ` The link expires on ${new Date(employee.claim.expiresAt).toLocaleDateString()}.`
    : '';
  return (
    `Hi ${employee.name}, your Elecbits HR record is ready.\n` +
    `Open ${link} and sign in with ${employee.email} to set your password.${expiry} ` +
    `You can complete your profile details after signing in.`
  );
};

/**
 * The Admin invite door (access-first, decisions D1–D4): admin chooses who
 * (email), where they sit (manager) and what they may do (roles).
 * The employee code is auto-generated; the person fills in their own details
 * in Profile after claiming. Email delivery is a later transport, for now
 * the admin copies the claim instructions.
 */
const InviteEmployeePage = () => {
  const designationFieldId = useId();
  const locationFieldId = useId();

  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [reportsTo, setReportsTo] = useState('');
  const [locationId, setLocationId] = useState('');
  const [roleIds, setRoleIds] = useState<string[]>([]);
  const [dateOfJoining, setDateOfJoining] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [designationId, setDesignationId] = useState('');
  const [invited, setInvited] = useState<EmployeeWithClaim | null>(null);
  const [copied, setCopied] = useState<'text' | 'link' | null>(null);

  const { employees } = useEmployees();
  const { roles } = useRoles();
  const { departments } = useDepartments();

  const managers = (employees ?? []).filter((e) => e.status !== 'inactive');
  // The Employee role attaches automatically, offering it would only confuse.
  const grantableRoles = (roles ?? []).filter((r) => r.key !== ROLE_KEYS.EMPLOYEE);

  const { inviteEmployee, isInvitingEmployee, inviteEmployeeError, resetInviteEmployee } =
    useInviteEmployee({ onSuccess: setInvited });

  const toggleRole = (id: string) =>
    setRoleIds((prev) => (prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    inviteEmployee({
      email,
      name,
      reportsTo,
      roleIds,
      ...(locationId ? { locationId } : {}),
      ...(dateOfJoining ? { dateOfJoining } : {}),
      ...(departmentId ? { departmentId } : {}),
      ...(designationId ? { designationId } : {}),
    });
  };

  const copy = async (what: 'text' | 'link') => {
    if (!invited) return;
    try {
      await navigator.clipboard.writeText(
        what === 'link' ? inviteLink(invited) : inviteText(invited),
      );
      setCopied(what);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      // Clipboard can be unavailable (permissions); the text stays selectable.
    }
  };

  const reset = () => {
    setEmail('');
    setName('');
    setReportsTo('');
    setRoleIds([]);
    setDateOfJoining('');
    setDepartmentId('');
    setDesignationId('');
    setLocationId('');
    setInvited(null);
    resetInviteEmployee();
  };

  if (invited) {
    return (
      <div className='max-w-xl space-y-4'>
        <h1 className='text-2xl font-semibold text-slate-800'>Invite sent · record ready</h1>
        <div className='rounded-xl border border-slate-200 bg-white p-5'>
          <p className='text-sm text-slate-700'>
            <span className='font-medium'>{invited.name}</span>, {invited.employeeCode} ·{' '}
            {invited.email}
          </p>
          <p className='mt-1 text-xs text-slate-500'>
            Status: {invited.status}, becomes active when they claim their record.
            {invited.claim &&
              ' The invite link below is shown once, copy it now. If it expires, issue a new one under "Waiting to claim" on this page.'}
          </p>
          <pre className='mt-4 whitespace-pre-wrap rounded-md bg-slate-50 p-3 text-xs text-slate-600'>
            {inviteText(invited)}
          </pre>
          <div className='mt-3 flex flex-wrap gap-2'>
            <PrimaryButton onClick={() => void copy('link')}>
              {copied === 'link' ? 'Copied!' : 'Copy link'}
            </PrimaryButton>
            <SecondaryButton onClick={() => void copy('text')}>
              {copied === 'text' ? 'Copied!' : 'Copy invite message'}
            </SecondaryButton>
            <SecondaryButton onClick={reset}>Invite another</SecondaryButton>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className='max-w-xl space-y-4'>
      <h1 className='text-2xl font-semibold text-slate-800'>Invite employee</h1>
      <p className='text-sm text-slate-500'>
        Access-first onboarding: you choose who joins and what they can do. The employee code is
        assigned automatically, and they fill in their own details after claiming their record.
        (HR&apos;s full add-employee form lives under HR → People.)
      </p>

      <form onSubmit={submit} className='space-y-4 rounded-xl border border-slate-200 bg-white p-5'>
        <InputField
          label='Company email'
          type='email'
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder='new.hire@elecbits.in'
        />

        <InputField
          label='Full name'
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder='Asha Verma'
        />

        <div className='grid grid-cols-2 gap-3'>
          <SelectField
            label='Reporting manager'
            required
            value={reportsTo}
            onChange={(e) => setReportsTo(e.target.value)}
            placeholder='Select a manager…'
          >
            {managers.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}, {m.employeeCode}
              </option>
            ))}
          </SelectField>
        </div>

        <div className='grid grid-cols-2 gap-3'>
          <SelectField
            label='Department (optional)'
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
            placeholder='Not set'
            options={homeUnits(departments).map((d) => ({ value: d.id, label: d.name }))}
          />
          <FieldFrame id={designationFieldId} label='Designation (optional)'>
            <DesignationSelect
              id={designationFieldId}
              value={designationId}
              onChange={setDesignationId}
              className={CONTROL_CLASS}
            />
          </FieldFrame>
        </div>

        <InputField
          label='Joining date (optional)'
          type='date'
          value={dateOfJoining}
          onChange={(e) => setDateOfJoining(e.target.value)}
          hint={
            <>
              With a joining date, the onboarding checklist and the probation default apply from day
              one. Without it, the record shows up under HR&rsquo;s incomplete records.
            </>
          }
        />

        <FieldFrame id={locationFieldId} label='Location'>
          <LocationSelect
            id={locationFieldId}
            value={locationId}
            onChange={setLocationId}
            className={CONTROL_CLASS}
          />
        </FieldFrame>

        <fieldset className='space-y-1'>
          <legend className={LABEL_CLASS}>Roles to give</legend>
          <p className='text-xs text-slate-500'>
            The Employee role (the basics) is given automatically.
          </p>
          <div className='mt-1 space-y-1.5'>
            {grantableRoles.map((r) => (
              <CheckboxField
                key={r.id}
                checked={roleIds.includes(r.id)}
                onChange={() => toggleRole(r.id)}
                label={
                  <>
                    {r.name}
                    {r.description && (
                      <span className='text-xs text-slate-500'>, {r.description}</span>
                    )}
                  </>
                }
              />
            ))}
            {grantableRoles.length === 0 && (
              <p className='text-xs text-slate-500'>No other roles yet.</p>
            )}
          </div>
        </fieldset>

        {inviteEmployeeError && (
          <p className='text-sm text-red-600'>{apiErrorMessage(inviteEmployeeError)}</p>
        )}

        <div className='flex justify-end'>
          <PrimaryButton type='submit' loading={isInvitingEmployee} loadingLabel='Inviting…'>
            Create invite
          </PrimaryButton>
        </div>
      </form>

      <WaitingToClaim people={(employees ?? []).filter((e) => e.status === 'invited')} />
    </div>
  );
};

/**
 * Invited records nobody has claimed yet. "New link" replaces the old link
 * (the old one stops working), for an expired or lost invite.
 */
const WaitingToClaim = ({ people }: { people: Employee[] }) => {
  const [issued, setIssued] = useState<{ id: string; link: string; expiresAt: string } | null>(
    null,
  );
  const [copied, setCopied] = useState(false);
  const { issueClaimLink, isIssuingClaimLink, issueClaimLinkError } = useIssueClaimLink({
    onSuccess: ({ token, expiresAt }, id) => {
      setCopied(false);
      setIssued({ id, link: claimUrl(token), expiresAt });
    },
  });
  if (people.length === 0) return null;
  const copyLink = async (link: string) => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      // Clipboard unavailable, the link stays selectable below.
    }
  };
  return (
    <div className='space-y-2 rounded-xl border border-slate-200 bg-white p-5'>
      <h2 className='text-sm font-semibold text-slate-700'>Waiting to claim ({people.length})</h2>
      <p className='text-xs text-slate-500'>
        A new link replaces the old one, which stops working.
      </p>
      {issueClaimLinkError && (
        <p className='text-sm text-red-600'>{apiErrorMessage(issueClaimLinkError)}</p>
      )}
      <ul className='divide-y divide-slate-100'>
        {people.map((p) => (
          <li key={p.id} className='space-y-2 py-2 text-sm'>
            <div className='flex flex-wrap items-center gap-2'>
              <span className='font-medium text-slate-800'>{p.name}</span>
              <span className='text-xs text-slate-500'>{p.email}</span>
              <SecondaryButton
                size='sm'
                disabled={isIssuingClaimLink}
                onClick={() => issueClaimLink(p.id)}
                className='ml-auto px-2.5'
              >
                New link
              </SecondaryButton>
            </div>
            {issued?.id === p.id && (
              <div className='flex flex-wrap items-center gap-2 rounded-md bg-slate-50 p-2'>
                <code className='min-w-0 flex-1 break-all text-xs text-slate-600'>
                  {issued.link}
                </code>
                <PrimaryButton size='sm' onClick={() => void copyLink(issued.link)}>
                  {copied ? 'Copied!' : 'Copy link'}
                </PrimaryButton>
                <span className='w-full text-xs text-slate-500'>
                  Expires {new Date(issued.expiresAt).toLocaleDateString()}
                </span>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default InviteEmployeePage;
