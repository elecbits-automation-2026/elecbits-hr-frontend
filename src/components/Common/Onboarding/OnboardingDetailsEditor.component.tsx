import { useEffect, useRef, useState } from 'react';

import type {
  OnboardingDocumentKind,
  OnboardingFile,
} from '@typeDefs/services/api/onboardingDetails.api.service.type';
import type { OnboardingTarget } from '@typeDefs/services/api/onboardingDetails.api.service.type';
import {
  DangerOutlineButton,
  PrimaryButton,
  SecondaryButton,
} from '@components/Common/Buttons/Buttons.component';
import CheckboxField from '@components/Common/Form/CheckboxField.component';
import SelectField from '@components/Common/Form/SelectField.component';
import { FormSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import { useOnboardingDocument } from '@hooks/Common/Onboarding/mutation/useOnboardingDocument.hook';
import { useRemoveOnboardingDetails } from '@hooks/Common/Onboarding/mutation/useRemoveOnboardingDetails.hook';
import { useSaveOnboardingDetails } from '@hooks/Common/Onboarding/mutation/useSaveOnboardingDetails.hook';
import {
  useBuddyOptions,
  useOnboardingDetails,
} from '@hooks/Common/Onboarding/query/useOnboardingDetails.hook';
import { apiErrorMessage } from '@utils/apiError';

const DOCUMENTS: Array<{
  kind: OnboardingDocumentKind;
  field: 'photoId' | 'companyDoc' | 'teamDoc' | 'trainingDoc';
  label: string;
  accept: string;
  hint: string;
}> = [
  {
    kind: 'photo-id',
    field: 'photoId',
    label: 'Photo ID',
    accept: '.jpg,.jpeg,.png,.pdf',
    hint: 'JPG, PNG or PDF',
  },
  {
    kind: 'company-doc',
    field: 'companyDoc',
    label: 'Company document',
    accept: '.pdf,.doc,.docx,.jpg,.jpeg,.png',
    hint: 'PDF, Word or image',
  },
  {
    kind: 'team-doc',
    field: 'teamDoc',
    label: 'Team document',
    accept: '.pdf,.doc,.docx,.jpg,.jpeg,.png',
    hint: 'PDF, Word or image',
  },
  {
    kind: 'training-doc',
    field: 'trainingDoc',
    label: 'Training document',
    accept: '.pdf,.doc,.docx,.jpg,.jpeg,.png',
    hint: 'PDF, Word or image',
  },
];

const MAX_BYTES = 10 * 1024 * 1024;

const sizeOf = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
const dateOf = (iso: string) =>
  new Date(iso).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });

/** The row buttons are a touch taller than the default `sm` size. */
const btn = 'py-1.5 text-slate-700';

/** One document row: what's attached, view, upload/replace, remove. */
const DocumentRow = ({
  target,
  doc,
  file,
  canEdit,
}: {
  target: OnboardingTarget;
  doc: (typeof DOCUMENTS)[number];
  file: OnboardingFile | null;
  canEdit: boolean;
}) => {
  const input = useRef<HTMLInputElement>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const {
    uploadDocument,
    isUploadingDocument,
    uploadDocumentError,
    removeDocument,
    isRemovingDocument,
    removeDocumentError,
    openDocument,
    isOpeningDocument,
    openDocumentError,
  } = useOnboardingDocument(target, doc.kind);
  const busy = isUploadingDocument || isRemovingDocument;
  const error =
    localError ??
    (uploadDocumentError || removeDocumentError || openDocumentError
      ? apiErrorMessage(uploadDocumentError ?? removeDocumentError ?? openDocumentError)
      : null);

  return (
    <li className='flex flex-wrap items-center justify-between gap-3 py-3'>
      <div className='min-w-0'>
        <p className='text-sm font-medium text-slate-800'>{doc.label}</p>
        {file ? (
          <p className='truncate text-xs text-slate-500'>
            {file.fileName} · {sizeOf(file.size)} · uploaded {dateOf(file.uploadedAt)}
          </p>
        ) : (
          <p className='text-xs text-slate-400'>Not uploaded · {doc.hint}, up to 10 MB</p>
        )}
        {error && <p className='text-xs text-red-600'>{error}</p>}
      </div>
      <div className='flex gap-2'>
        {file && (
          <SecondaryButton
            size='sm'
            className={btn}
            disabled={isOpeningDocument}
            onClick={() => openDocument()}
          >
            View
          </SecondaryButton>
        )}
        {canEdit && (
          <>
            <input
              ref={input}
              type='file'
              accept={doc.accept}
              className='hidden'
              aria-label={`Upload ${doc.label}`}
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (!f) return;
                if (f.size > MAX_BYTES) {
                  setLocalError('The file must be under 10 MB');
                  return;
                }
                setLocalError(null);
                uploadDocument(f);
              }}
            />
            <SecondaryButton
              size='sm'
              className={btn}
              disabled={busy}
              onClick={() => input.current?.click()}
            >
              {isUploadingDocument ? 'Uploading…' : file ? 'Replace' : 'Upload'}
            </SecondaryButton>
            {file && (
              <DangerOutlineButton
                size='sm'
                disabled={busy}
                onClick={() => removeDocument()}
                className='border-red-200 py-1.5 disabled:opacity-40'
              >
                Remove
              </DangerOutlineButton>
            )}
          </>
        )}
      </div>
    </li>
  );
};

/**
 * Onboarding details editor: buddy, kit status, onboarded, and the four
 * documents (stored in S3 by the backend). The same component serves the
 * person on My profile (`target='me'`) and HR on anyone (`target=<employeeId>`);
 * the backend decides who may do what, `canEdit` only hides the controls.
 */
const OnboardingDetailsEditor = ({
  target,
  canEdit,
}: {
  target: OnboardingTarget;
  canEdit: boolean;
}) => {
  const { onboardingDetails, isLoadingOnboardingDetails, onboardingDetailsError } =
    useOnboardingDetails(target);
  const { buddyOptions } = useBuddyOptions(target, canEdit);

  const [buddyId, setBuddyId] = useState('');
  const [kitStatus, setKitStatus] = useState(false);
  const [onboarded, setOnboarded] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!onboardingDetails) return;
    setBuddyId(onboardingDetails.onboardingBuddy?.id ?? '');
    setKitStatus(onboardingDetails.kitStatus);
    setOnboarded(onboardingDetails.onboarded);
  }, [onboardingDetails]);

  const { saveOnboardingDetails, isSavingOnboardingDetails, saveOnboardingDetailsError } =
    useSaveOnboardingDetails(target);
  const save = () =>
    saveOnboardingDetails(
      { onboardingBuddyId: buddyId || null, kitStatus, onboarded },
      {
        onSuccess: () => {
          setSaved(true);
          setTimeout(() => setSaved(false), 2000);
        },
      },
    );
  const { removeOnboardingDetails, isRemovingOnboardingDetails, removeOnboardingDetailsError } =
    useRemoveOnboardingDetails(target);
  const removeAll = () =>
    removeOnboardingDetails(undefined, { onSuccess: () => setConfirmDelete(false) });

  if (isLoadingOnboardingDetails)
    return <FormSkeleton fields={3} label='Loading onboarding details' />;
  if (onboardingDetailsError)
    return <p className='text-sm text-red-600'>{apiErrorMessage(onboardingDetailsError)}</p>;
  const d = onboardingDetails!;
  const dirty =
    buddyId !== (d.onboardingBuddy?.id ?? '') ||
    kitStatus !== d.kitStatus ||
    onboarded !== d.onboarded;

  return (
    <div className='space-y-6'>
      <section className='space-y-4'>
        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
          {canEdit ? (
            <SelectField
              id={`buddy-${target}`}
              label='Onboarding buddy'
              value={buddyId}
              onChange={(e) => setBuddyId(e.target.value)}
            >
              <option value=''>No buddy</option>
              {/* Keep the current buddy selectable even if they've since left. */}
              {d.onboardingBuddy && !buddyOptions?.some((o) => o.id === d.onboardingBuddy!.id) && (
                <option value={d.onboardingBuddy.id}>
                  {d.onboardingBuddy.name}, {d.onboardingBuddy.employeeCode}
                </option>
              )}
              {(buddyOptions ?? []).map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}, {o.employeeCode}
                  {o.designation ? ` (${o.designation})` : ''}
                </option>
              ))}
            </SelectField>
          ) : (
            <div className='space-y-1'>
              <p className='block text-xs font-medium text-slate-600'>Onboarding buddy</p>
              <p className='text-sm text-slate-800'>
                {d.onboardingBuddy
                  ? `${d.onboardingBuddy.name}, ${d.onboardingBuddy.employeeCode}`
                  : '-'}
              </p>
            </div>
          )}
          <div className='flex flex-col justify-end gap-2'>
            <CheckboxField
              label='Joining kit received'
              checked={kitStatus}
              disabled={!canEdit}
              onChange={(e) => setKitStatus(e.target.checked)}
              className='items-center'
            />
            <CheckboxField
              label='Onboarding complete'
              checked={onboarded}
              disabled={!canEdit}
              onChange={(e) => setOnboarded(e.target.checked)}
              className='items-center'
            />
          </div>
        </div>
        {canEdit && (
          <div className='flex items-center gap-3'>
            <PrimaryButton
              disabled={!dirty}
              loading={isSavingOnboardingDetails}
              loadingLabel='Saving…'
              onClick={save}
            >
              Save
            </PrimaryButton>
            {saved && <span className='text-xs text-green-700'>Saved</span>}
            {saveOnboardingDetailsError && (
              <span className='text-xs text-red-600'>
                {apiErrorMessage(saveOnboardingDetailsError)}
              </span>
            )}
          </div>
        )}
      </section>

      <section>
        <h3 className='text-xs font-semibold uppercase tracking-wide text-slate-500'>Documents</h3>
        <ul className='divide-y divide-slate-100'>
          {DOCUMENTS.map((doc) => (
            <DocumentRow
              key={doc.kind}
              target={target}
              doc={doc}
              file={d[doc.field]}
              canEdit={canEdit}
            />
          ))}
        </ul>
      </section>

      {canEdit && d.exists && (
        <section className='space-y-2 border-t border-slate-100 pt-4'>
          <p className='text-xs text-slate-500'>
            Removing clears the buddy, kit and onboarded status and deletes every uploaded document.
          </p>
          <DangerOutlineButton
            disabled={isRemovingOnboardingDetails}
            onClick={() => (confirmDelete ? removeAll() : setConfirmDelete(true))}
            className={`px-3 py-1.5 disabled:opacity-40 ${
              confirmDelete
                ? 'border-0 bg-red-600 font-medium text-white hover:bg-red-500'
                : 'border-red-200'
            }`}
          >
            {confirmDelete ? 'Yes, remove all onboarding details' : 'Remove onboarding details'}
          </DangerOutlineButton>
          {removeOnboardingDetailsError && (
            <p className='text-xs text-red-600'>{apiErrorMessage(removeOnboardingDetailsError)}</p>
          )}
        </section>
      )}
    </div>
  );
};

export default OnboardingDetailsEditor;
