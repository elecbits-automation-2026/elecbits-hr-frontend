import { useRef, type ChangeEvent } from 'react';

import type { LeaveRequest } from '@typeDefs/services/api/leaves.api.service.type';
import { LinkButton, SubtleLinkButton } from '@components/Common/Buttons/Buttons.component';
import { useLeaveCertificate } from '@hooks/Employee/Leaves/mutation/useLeaveCertificate.hook';
import { apiErrorMessage } from '@utils/apiError';

/**
 * Sick-leave certificate (exit module): during notice, 3+ sick days in a row
 * need one, or they're unpaid in the full & final. Shows on any sick leave so
 * a certificate can always be attached; flagged when it's required.
 */
const LeaveCertificate = ({ leave }: { leave: LeaveRequest }) => {
  const file = useRef<HTMLInputElement>(null);
  const {
    uploadCertificate,
    isUploadingCertificate,
    uploadCertificateError,
    openCertificate,
    openCertificateError,
  } = useLeaveCertificate(leave.id);
  if (leave.type !== 'sick' || leave.status === 'declined' || leave.status === 'cancelled') {
    return null;
  }
  const pick = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) uploadCertificate(f);
    e.target.value = '';
  };
  return (
    <div className='mt-1 text-xs'>
      <input
        aria-label='Upload medical certificate'
        ref={file}
        type='file'
        accept='application/pdf,image/jpeg,image/png'
        onChange={pick}
        className='hidden'
      />
      {leave.certificate ? (
        <span className='flex flex-wrap items-center gap-2'>
          <LinkButton
            onClick={() => openCertificate()}
            className='text-xs text-brand-700 hover:text-brand-700 hover:underline'
          >
            Certificate: {leave.certificate.fileName}
          </LinkButton>
          <SubtleLinkButton
            onClick={() => file.current?.click()}
            className='text-xs hover:text-slate-700'
          >
            Replace
          </SubtleLinkButton>
        </span>
      ) : (
        <span className='flex flex-wrap items-center gap-2'>
          {leave.certificateNeeded && (
            <span className='rounded-full bg-amber-50 px-2 py-0.5 text-amber-800'>
              Certificate needed, the leave can’t be approved without it
            </span>
          )}
          <LinkButton
            loading={isUploadingCertificate}
            loadingLabel='Uploading…'
            onClick={() => file.current?.click()}
            className='text-xs text-brand-700 hover:text-brand-700 hover:underline'
          >
            Upload medical certificate
          </LinkButton>
        </span>
      )}
      {(uploadCertificateError || openCertificateError) && (
        <p className='text-red-600'>
          {apiErrorMessage(uploadCertificateError ?? openCertificateError)}
        </p>
      )}
    </div>
  );
};

export default LeaveCertificate;
