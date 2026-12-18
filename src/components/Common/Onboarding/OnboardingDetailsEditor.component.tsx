import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type {
  OnboardingDetails,
  OnboardingDocumentKind,
  OnboardingFile,
} from '@app-types/api.types';
import { onboardingDetailsApi, type OnboardingTarget } from '@services/api/onboardingDetails.api';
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

const btn =
  'rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50 disabled:opacity-40';

/** One document row: what's attached, view, upload/replace, remove. */
const DocumentRow = ({
  target,
  doc,
  file,
  canEdit,
  onChanged,
}: {
  target: OnboardingTarget;
  doc: (typeof DOCUMENTS)[number];
  file: OnboardingFile | null;
  canEdit: boolean;
  onChanged: (fresh: OnboardingDetails) => void;
}) => {
  const input = useRef<HTMLInputElement>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const upload = useMutation({
    mutationFn: (f: File) => onboardingDetailsApi.uploadDocument(target, doc.kind, f),
    onSuccess: onChanged,
  });
  const remove = useMutation({
    mutationFn: () => onboardingDetailsApi.removeDocument(target, doc.kind),
    onSuccess: onChanged,
  });
  const open = useMutation({
    mutationFn: () => onboardingDetailsApi.openDocument(target, doc.kind),
  });
  const busy = upload.isPending || remove.isPending;
  const error =
    localError ??
    (upload.error || remove.error || open.error
      ? apiErrorMessage(upload.error ?? remove.error ?? open.error)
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
          <button
            type='button'
            className={btn}
            disabled={open.isPending}
            onClick={() => open.mutate()}
          >
            View
          </button>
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
                upload.mutate(f);
              }}
            />
            <button
              type='button'
              className={btn}
              disabled={busy}
              onClick={() => input.current?.click()}
            >
              {upload.isPending ? 'Uploading…' : file ? 'Replace' : 'Upload'}
            </button>
            {file && (
              <button
                type='button'
                disabled={busy}
                onClick={() => remove.mutate()}
                className='rounded-md border border-red-200 px-3 py-1.5 text-xs text-red-700 hover:bg-red-50 disabled:opacity-40'
              >
                Remove
              </button>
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
  const queryClient = useQueryClient();
  const key = ['onboarding-details', target];
  const details = useQuery({ queryKey: key, queryFn: () => onboardingDetailsApi.get(target) });
  const options = useQuery({
    queryKey: ['onboarding-details', target, 'buddy-options'],
    queryFn: () => onboardingDetailsApi.buddyOptions(target),
    enabled: canEdit,
  });

  const [buddyId, setBuddyId] = useState('');
  const [kitStatus, setKitStatus] = useState(false);
  const [onboarded, setOnboarded] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!details.data) return;
    setBuddyId(details.data.onboardingBuddy?.id ?? '');
    setKitStatus(details.data.kitStatus);
    setOnboarded(details.data.onboarded);
  }, [details.data]);

  const refreshed = (fresh: OnboardingDetails) => {
    queryClient.setQueryData(key, fresh);
    queryClient.invalidateQueries({ queryKey: ['onboarding-details-list'] });
  };

  const save = useMutation({
    mutationFn: () =>
      onboardingDetailsApi.update(target, {
        onboardingBuddyId: buddyId || null,
        kitStatus,
        onboarded,
      }),
    onSuccess: (fresh) => {
      refreshed(fresh);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    },
  });
  const removeAll = useMutation({
    mutationFn: () => onboardingDetailsApi.remove(target),
    onSuccess: () => {
      setConfirmDelete(false);
      queryClient.invalidateQueries({ queryKey: ['onboarding-details'] });
      queryClient.invalidateQueries({ queryKey: ['onboarding-details-list'] });
    },
  });

  if (details.isLoading) return <p className='text-sm text-slate-500'>Loading…</p>;
  if (details.error)
    return <p className='text-sm text-red-600'>{apiErrorMessage(details.error)}</p>;
  const d = details.data!;
  const dirty =
    buddyId !== (d.onboardingBuddy?.id ?? '') ||
    kitStatus !== d.kitStatus ||
    onboarded !== d.onboarded;

  return (
    <div className='space-y-6'>
      <section className='space-y-4'>
        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
          <div className='space-y-1'>
            <label htmlFor={`buddy-${target}`} className='block text-xs font-medium text-slate-600'>
              Onboarding buddy
            </label>
            {canEdit ? (
              <select
                id={`buddy-${target}`}
                value={buddyId}
                onChange={(e) => setBuddyId(e.target.value)}
                className='w-full rounded-md border border-slate-300 px-3 py-2 text-sm'
              >
                <option value=''>No buddy</option>
                {/* Keep the current buddy selectable even if they've since left. */}
                {d.onboardingBuddy &&
                  !options.data?.some((o) => o.id === d.onboardingBuddy!.id) && (
                    <option value={d.onboardingBuddy.id}>
                      {d.onboardingBuddy.name}, {d.onboardingBuddy.employeeCode}
                    </option>
                  )}
                {(options.data ?? []).map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}, {o.employeeCode}
                    {o.designation ? ` (${o.designation})` : ''}
                  </option>
                ))}
              </select>
            ) : (
              <p className='text-sm text-slate-800'>
                {d.onboardingBuddy
                  ? `${d.onboardingBuddy.name}, ${d.onboardingBuddy.employeeCode}`
                  : '-'}
              </p>
            )}
          </div>
          <div className='flex flex-col justify-end gap-2'>
            <label className='flex items-center gap-2 text-sm text-slate-700'>
              <input
                type='checkbox'
                checked={kitStatus}
                disabled={!canEdit}
                onChange={(e) => setKitStatus(e.target.checked)}
              />
              Joining kit received
            </label>
            <label className='flex items-center gap-2 text-sm text-slate-700'>
              <input
                type='checkbox'
                checked={onboarded}
                disabled={!canEdit}
                onChange={(e) => setOnboarded(e.target.checked)}
              />
              Onboarding complete
            </label>
          </div>
        </div>
        {canEdit && (
          <div className='flex items-center gap-3'>
            <button
              type='button'
              disabled={!dirty || save.isPending}
              onClick={() => save.mutate()}
              className='rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-500 disabled:opacity-40'
            >
              {save.isPending ? 'Saving…' : 'Save'}
            </button>
            {saved && <span className='text-xs text-green-700'>Saved</span>}
            {save.error && (
              <span className='text-xs text-red-600'>{apiErrorMessage(save.error)}</span>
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
              onChanged={refreshed}
            />
          ))}
        </ul>
      </section>

      {canEdit && d.exists && (
        <section className='space-y-2 border-t border-slate-100 pt-4'>
          <p className='text-xs text-slate-500'>
            Removing clears the buddy, kit and onboarded status and deletes every uploaded document.
          </p>
          <button
            type='button'
            disabled={removeAll.isPending}
            onClick={() => (confirmDelete ? removeAll.mutate() : setConfirmDelete(true))}
            className={`rounded-md px-3 py-1.5 text-sm disabled:opacity-40 ${
              confirmDelete
                ? 'bg-red-600 font-medium text-white hover:bg-red-500'
                : 'border border-red-200 text-red-700 hover:bg-red-50'
            }`}
          >
            {confirmDelete ? 'Yes, remove all onboarding details' : 'Remove onboarding details'}
          </button>
          {removeAll.error && (
            <p className='text-xs text-red-600'>{apiErrorMessage(removeAll.error)}</p>
          )}
        </section>
      )}
    </div>
  );
};

export default OnboardingDetailsEditor;
