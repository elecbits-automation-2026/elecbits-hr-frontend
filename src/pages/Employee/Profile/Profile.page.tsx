import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

import type { UpdateMeInput } from '@typeDefs/services/api/me.api.service.type';
import { RESIGNATION_ROUTE } from '@constants/Common/navigation/routes.constants';
import { PERMISSIONS } from '@constants/Common/auth/permissions.generated';
import { holds } from '@utils/sections';
import MyDocuments from '@components/Employee/Profile/MyDocuments.component';
import OnboardingDetailsEditor from '@components/Common/Onboarding/OnboardingDetailsEditor.component';
import { apiErrorMessage } from '@utils/apiError';
import QueryError from '@components/Common/Utilities/QueryError.component';
import { PrimaryButton, RowButton } from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import SelectField from '@components/Common/Form/SelectField.component';
import TextareaField from '@components/Common/Form/TextareaField.component';
import { FormSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import { useUpdateProfile } from '@hooks/Employee/Profile/mutation/useUpdateProfile.hook';
import { useMyAssets } from '@hooks/Employee/Profile/query/useMyAssets.hook';
import { useMyExit } from '@hooks/Employee/Profile/query/useMyExit.hook';
import { useMySalary } from '@hooks/Employee/Profile/query/useMySalary.hook';
import { useProfile } from '@hooks/Employee/Profile/query/useProfile.hook';
import {
  CONTACT_EMAIL_OPTIONS,
  GENDER_OPTIONS,
  PROFILE_TABS,
} from '@pages/Employee/Profile/Profile.data';
import ProfileAssetsTab from '@pages/Employee/Profile/ProfileAssetsTab.component';
import ProfileExitTab from '@pages/Employee/Profile/ProfileExitTab.component';
import ProfileFact from '@pages/Employee/Profile/ProfileFact.component';
import ProfileGrid from '@pages/Employee/Profile/ProfileGrid.component';
import ProfileSalaryTab from '@pages/Employee/Profile/ProfileSalaryTab.component';
import { dash, orNull, person, toForm } from '@pages/Employee/Profile/profile';
import type { FormState, ProfileTabKey } from '@typeDefs/pages/Employee/Profile/Profile.page.type';

/**
 * ERPNext-style employee profile in tabs. Personal identity fields are
 * self-serve (decision D3); company placement and joining terms are
 * org-controlled and read-only here, HRBP changes those through People.
 * Salary & Bank is ME-SCOPED (§3.1): the backend serves only the caller's own
 * row, and other people's salary needs the PR compensation module.
 */
const ProfilePage = () => {
  const [tab, setTab] = useState<ProfileTabKey>('overview');
  const [form, setForm] = useState<FormState | null>(null);
  const [saved, setSaved] = useState(false);

  const { profile: me, isLoadingProfile: isLoading, profileError: error } = useProfile();

  // Private data is fetched only when its tab opens.
  const { salary, isLoadingSalary, salaryError } = useMySalary(tab === 'salary');
  const { assets, isLoadingAssets, assetsError } = useMyAssets(tab === 'assets');
  const { exitRecord, isLoadingExitRecord, exitRecordError } = useMyExit(tab === 'exit');

  // Seed the form once the profile arrives (and after outside refreshes).
  useEffect(() => {
    if (me) setForm(toForm(me));
  }, [me]);

  const { updateProfile, isUpdatingProfile, updateProfileError } = useUpdateProfile();

  const set = (key: keyof FormState) => (v: string) => setForm((f) => (f ? { ...f, [key]: v } : f));

  const editableTab = tab === 'overview' || tab === 'contacts' || tab === 'address';

  const patchForTab = useMemo((): UpdateMeInput => {
    if (!form) return {};
    if (tab === 'overview') {
      return {
        firstName: form.firstName.trim() || undefined,
        middleName: orNull(form.middleName),
        lastName: orNull(form.lastName),
        gender: orNull(form.gender),
        dateOfBirth: orNull(form.dateOfBirth),
      };
    }
    if (tab === 'contacts') {
      return {
        phone: orNull(form.phone),
        personalEmail: orNull(form.personalEmail),
        preferredContactEmail:
          form.preferredContactEmail === 'company' || form.preferredContactEmail === 'personal'
            ? form.preferredContactEmail
            : null,
        workUpdateSheetLink: orNull(form.workUpdateSheetLink),
      };
    }
    return {
      currentAddress: orNull(form.currentAddress),
      permanentAddress: orNull(form.permanentAddress),
    };
  }, [form, tab]);

  if (isLoading) return <FormSkeleton fields={6} label='Loading your profile' />;
  if (error || !me || !form) return <QueryError error={error} />;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    updateProfile(patchForTab, {
      onSuccess: () => {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      },
    });
  };

  const tabContent: Record<ProfileTabKey, ReactNode> = {
    overview: (
      <ProfileGrid>
        <InputField
          label='First name'
          value={form.firstName}
          onChange={(e) => set('firstName')(e.target.value)}
        />
        <InputField
          label='Middle name'
          value={form.middleName}
          onChange={(e) => set('middleName')(e.target.value)}
        />
        <InputField
          label='Last name'
          value={form.lastName}
          onChange={(e) => set('lastName')(e.target.value)}
        />
        <ProfileFact label='Full name' value={me.name} />
        <SelectField
          label='Gender'
          value={form.gender}
          onChange={(e) => set('gender')(e.target.value)}
          placeholder='-'
          options={GENDER_OPTIONS}
        />
        <InputField
          label='Date of birth'
          type='date'
          value={form.dateOfBirth}
          onChange={(e) => set('dateOfBirth')(e.target.value)}
        />
        <ProfileFact label='Series (employee code)' value={me.employeeCode} />
        <ProfileFact label='Date of joining' value={dash(me.dateOfJoining)} />
        <ProfileFact label='Status' value={me.status} />
      </ProfileGrid>
    ),
    company: (
      <ProfileGrid>
        <ProfileFact label='Company' value='Elecbits' />
        <ProfileFact label='Designation' value={dash(me.designation)} />
        <ProfileFact label='Department' value={me.department?.name ?? '-'} />
        <ProfileFact
          label='Location'
          value={
            me.location
              ? [me.location.name, me.location.city, me.location.state].filter(Boolean).join(', ')
              : '-'
          }
        />
        <ProfileFact label='Reports to' value={person(me.manager)} />
        <ProfileFact label='Employment type' value={dash(me.employmentType)} />
      </ProfileGrid>
    ),
    joining: (
      <ProfileGrid>
        <ProfileFact label='Offer date' value={dash(me.offerDate)} />
        <ProfileFact label='Confirmation date' value={dash(me.confirmationDate)} />
        <ProfileFact label='Notice (days)' value={dash(me.noticeDays)} />
      </ProfileGrid>
    ),
    contacts: (
      <ProfileGrid>
        <InputField
          label='Mobile'
          value={form.phone}
          // 10 digits exactly (user decision): strip non-digits, cap at 10.
          onChange={(e) => set('phone')(e.target.value.replace(/\D/g, '').slice(0, 10))}
        />
        <InputField
          label='Personal email'
          type='email'
          value={form.personalEmail}
          onChange={(e) => set('personalEmail')(e.target.value)}
        />
        <ProfileFact label='Company email' value={me.email} />
        <SelectField
          label='Preferred contact email'
          value={form.preferredContactEmail}
          onChange={(e) => set('preferredContactEmail')(e.target.value)}
          placeholder='-'
          options={CONTACT_EMAIL_OPTIONS}
        />
        <InputField
          label='Work update sheet link'
          type='url'
          value={form.workUpdateSheetLink}
          onChange={(e) => set('workUpdateSheetLink')(e.target.value)}
        />
      </ProfileGrid>
    ),
    address: (
      <div className='grid grid-cols-1 gap-4 lg:grid-cols-2'>
        <TextareaField
          label='Current address'
          value={form.currentAddress}
          onChange={(e) => set('currentAddress')(e.target.value)}
          textareaClassName='min-h-28'
        />
        <TextareaField
          label='Permanent address'
          value={form.permanentAddress}
          onChange={(e) => set('permanentAddress')(e.target.value)}
          textareaClassName='min-h-28'
        />
      </div>
    ),
    onboarding: (
      <OnboardingDetailsEditor target='me' canEdit={holds(me, PERMISSIONS.PROFILE.UPDATE)} />
    ),
    documents: <MyDocuments />,
    salary: <ProfileSalaryTab salary={salary} isLoading={isLoadingSalary} error={salaryError} />,
    assets: <ProfileAssetsTab assets={assets} isLoading={isLoadingAssets} error={assetsError} />,
    exit: (
      <ProfileExitTab exit={exitRecord} isLoading={isLoadingExitRecord} error={exitRecordError} />
    ),
  };

  return (
    <div className='w-full space-y-4'>
      <h1 className='text-2xl font-semibold text-slate-800'>My profile</h1>

      <div className='flex flex-wrap gap-1 border-b border-slate-200'>
        {PROFILE_TABS.filter(
          (t) => t.key !== 'documents' || holds(me, PERMISSIONS.EMPLOYEE_DOCUMENT.VIEW_OWN),
        ).map((t) => (
          <RowButton
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`-mb-px rounded-none rounded-t-md px-3 py-2 text-sm ${
              tab === t.key
                ? 'border border-b-white border-slate-200 bg-white font-medium text-brand-600'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {t.label}
          </RowButton>
        ))}
      </div>

      <form onSubmit={submit} className='space-y-4 rounded-xl border border-slate-200 bg-white p-5'>
        {tabContent[tab]}

        {updateProfileError && (
          <p className='text-sm text-red-600'>{apiErrorMessage(updateProfileError)}</p>
        )}

        {editableTab && (
          <div className='flex items-center justify-end gap-3'>
            {saved && <span className='text-xs text-green-700'>Saved</span>}
            <PrimaryButton type='submit' loading={isUpdatingProfile} loadingLabel='Saving…'>
              Save changes
            </PrimaryButton>
          </div>
        )}
      </form>

      {/* Resign lives here now, not in the main menu (learner, 2026-11-05). */}
      <p className='text-right text-xs text-slate-500'>
        Leaving Elecbits?{' '}
        <Link to={RESIGNATION_ROUTE} className='text-slate-500 underline hover:text-slate-700'>
          Resign
        </Link>
      </p>
    </div>
  );
};

export default ProfilePage;
