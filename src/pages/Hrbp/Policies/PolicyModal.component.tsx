import { useState } from 'react';

import type { Policy, PolicyCategory } from '@typeDefs/services/api/policies.api.service.type';
import type { Draft } from '@typeDefs/pages/Hrbp/Policies/Policies.page.type';
import { PrimaryButton, SecondaryButton } from '@components/Common/Buttons/Buttons.component';
import CheckboxField from '@components/Common/Form/CheckboxField.component';
import InputField from '@components/Common/Form/InputField.component';
import SelectField from '@components/Common/Form/SelectField.component';
import TextareaField from '@components/Common/Form/TextareaField.component';
import ModalShell from '@components/Common/Utilities/ModalShell.component';
import { useSavePolicy } from '@hooks/Hrbp/Policies/mutation/useSavePolicy.hook';
import { apiErrorMessage } from '@utils/apiError';
import { CATEGORIES, draftOf, emptyDraft } from '@pages/Hrbp/Policies/Policies.data';

/** Create/edit modal. Changing the version is called out as the re-ask act. */
const PolicyModal = ({ existing, onClose }: { existing: Policy | null; onClose: () => void }) => {
  const [draft, setDraft] = useState<Draft>(existing ? draftOf(existing) : emptyDraft());
  const [file, setFile] = useState<File | null>(null);
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const bumping = existing !== null && draft.version.trim() !== existing.version;

  const { savePolicy, isSavingPolicy, savePolicyError } = useSavePolicy();

  const valid =
    draft.title.trim().length >= 3 &&
    draft.version.trim().length > 0 &&
    (existing !== null || /^[a-z0-9][a-z0-9_-]{1,39}$/.test(draft.code.trim()));

  return (
    <ModalShell onClose={onClose}>
      <div className='w-full max-w-lg rounded-xl bg-white p-6 shadow-lg'>
        <h2 className='text-lg font-semibold text-slate-800'>
          {existing ? `Edit “${existing.title}”` : 'Add a policy'}
        </h2>

        <div className='mt-4 space-y-3'>
          {!existing && (
            <InputField
              label='Code (short handle, e.g. “coc”, fixed later)'
              value={draft.code}
              onChange={(e) => set('code', e.target.value.toLowerCase())}
              placeholder='coc'
            />
          )}
          <InputField
            label='Title'
            value={draft.title}
            onChange={(e) => set('title', e.target.value)}
          />
          <div className='flex gap-3'>
            <SelectField
              label='Category'
              className='flex-1'
              value={draft.category}
              onChange={(e) => set('category', e.target.value as PolicyCategory)}
              options={CATEGORIES}
            />
            <InputField
              label='Version'
              className='flex-1'
              value={draft.version}
              onChange={(e) => set('version', e.target.value)}
            />
            <InputField
              label='Effective from'
              className='flex-1'
              type='date'
              value={draft.effectiveFrom}
              onChange={(e) => set('effectiveFrom', e.target.value)}
            />
          </div>
          {bumping && (
            <p className='rounded-md bg-amber-50 p-3 text-xs text-amber-700'>
              Version change {existing!.version} → {draft.version.trim()}: everyone will be asked to
              acknowledge again. Existing signatures stay on record as the old version.
            </p>
          )}
          <TextareaField
            label='Summary'
            optional
            value={draft.summary}
            onChange={(e) => set('summary', e.target.value)}
            rows={2}
          />
          <InputField
            label='Document PDF (stored in the HRMS)'
            type='file'
            accept='application/pdf'
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            inputClassName='border-0 bg-transparent px-0 py-0 text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-sm file:text-slate-700'
            hint={
              file ? (
                `Will store “${file.name}”.`
              ) : existing?.hasDocument ? (
                <span className='text-green-700'>
                  A PDF is stored, choosing a file replaces it.
                </span>
              ) : undefined
            }
          />
          <InputField
            label='External link (fallback, ignored once a PDF is stored)'
            value={draft.docUrl}
            onChange={(e) => set('docUrl', e.target.value)}
            placeholder='https://…'
          />
          <CheckboxField
            label='Everyone must read and acknowledge this policy'
            checked={draft.ackRequired}
            onChange={(e) => set('ackRequired', e.target.checked)}
            className='items-center'
          />
        </div>

        {savePolicyError && (
          <p className='mt-2 text-sm text-red-600'>{apiErrorMessage(savePolicyError)}</p>
        )}

        <div className='mt-4 flex justify-end gap-2'>
          <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
          <PrimaryButton
            disabled={!valid}
            loading={isSavingPolicy}
            loadingLabel='Saving…'
            onClick={() => savePolicy({ existing, draft, file }, { onSuccess: () => onClose() })}
          >
            {existing ? 'Save changes' : 'Add policy'}
          </PrimaryButton>
        </div>
      </div>
    </ModalShell>
  );
};

export default PolicyModal;
