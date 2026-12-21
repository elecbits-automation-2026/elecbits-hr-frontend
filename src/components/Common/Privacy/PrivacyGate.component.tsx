import { useEffect, useRef, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

import { AUTH_ROUTE } from '@constants/Common/navigation/routes.constants';
import { PrimaryButton, SecondaryButton } from '@components/Common/Buttons/Buttons.component';
import { useAcceptPrivacyNotice } from '@hooks/Common/Privacy/mutation/useAcceptPrivacyNotice.hook';
import { usePrivacyGateStatus } from '@hooks/Common/Privacy/query/usePrivacyStatus.hook';
import { authService } from '@services/auth.service';
import { apiErrorMessage } from '@utils/apiError';

/**
 * The privacy notice gate (DPDP Act 2023): until the signed-in person has
 * accepted the CURRENT version of the notice, the app shows only the notice.
 * HR changes the version in Settings → Privacy notice to ask everyone again.
 * If the status can't be loaded the app stays usable, the gate must never
 * lock people out of their payslips because of a network blip.
 */
const PrivacyGate = ({ children }: { children: ReactNode }) => {
  const navigate = useNavigate();
  const { privacyStatus, isLoadingPrivacyStatus } = usePrivacyGateStatus();
  const { acceptPrivacyNotice, isAcceptingPrivacyNotice, acceptPrivacyNoticeError } =
    useAcceptPrivacyNotice();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const required = privacyStatus?.required ?? false;

  useEffect(() => {
    if (required) headingRef.current?.focus();
  }, [required]);

  if (isLoadingPrivacyStatus) return null;
  if (!privacyStatus || !required) return <>{children}</>;

  const notice = privacyStatus;
  return (
    <div className='flex min-h-screen items-start justify-center bg-slate-50 px-4 py-10'>
      <section
        aria-labelledby='privacy-title'
        className='w-full max-w-2xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm'
      >
        <h1
          id='privacy-title'
          ref={headingRef}
          tabIndex={-1}
          className='text-xl font-semibold text-slate-900 outline-none'
        >
          Before you continue: how we use your data
        </h1>
        <p className='mt-1 text-sm text-slate-600'>
          {notice.acceptedVersion
            ? 'The privacy notice has been updated. Please read the new version.'
            : 'Please read this once. It explains what Elecbits HR keeps about you and your rights.'}
        </p>
        <div
          // Focusable so a keyboard user can scroll the notice.
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
          aria-label='Privacy notice text'
          className='mt-4 max-h-[55vh] overflow-y-auto whitespace-pre-line rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700'
        >
          {notice.text}
        </div>
        <p className='mt-2 text-xs text-slate-600'>Version {notice.version}</p>
        {acceptPrivacyNoticeError && (
          <p role='alert' className='mt-3 text-sm text-red-700'>
            {apiErrorMessage(acceptPrivacyNoticeError)}
          </p>
        )}
        <div className='mt-5 flex flex-wrap justify-end gap-2'>
          <SecondaryButton
            onClick={() => {
              authService.logout();
              navigate(AUTH_ROUTE, { replace: true });
            }}
            className='text-slate-700'
          >
            Sign out
          </SecondaryButton>
          <PrimaryButton
            loading={isAcceptingPrivacyNotice}
            loadingLabel='Saving…'
            onClick={() => acceptPrivacyNotice(notice.version)}
          >
            I have read this and accept
          </PrimaryButton>
        </div>
      </section>
    </div>
  );
};

export default PrivacyGate;
