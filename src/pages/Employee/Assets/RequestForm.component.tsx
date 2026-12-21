import { useState } from 'react';

import type { AssetRequestType } from '@typeDefs/services/api/ops.api.service.type';
import type { AssetsFormProps } from '@typeDefs/pages/Employee/Assets/MyAssets.page.type';
import { PrimaryButton } from '@components/Common/Buttons/Buttons.component';
import SelectField from '@components/Common/Form/SelectField.component';
import TextareaField from '@components/Common/Form/TextareaField.component';
import { REQUEST_TYPE_LABELS, inputClass } from '@constants/Common/ops.constants';
import { useCreateAssetRequest } from '@hooks/Employee/Assets/mutation/useCreateAssetRequest.hook';
import { apiErrorMessage } from '@utils/apiError';

/** Ask OPS: a new asset, an upgrade or replacement, a repair, or a return. */
const RequestForm = ({ data }: AssetsFormProps) => {
  const [type, setType] = useState<AssetRequestType>('new');
  const [assetId, setAssetId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [note, setNote] = useState('');
  const { createAssetRequest, isCreatingAssetRequest, createAssetRequestError } =
    useCreateAssetRequest();
  const send = () =>
    createAssetRequest(
      {
        type,
        ...(type !== 'new' ? { assetId } : {}),
        ...(categoryId && type !== 'repair' && type !== 'return' ? { categoryId } : {}),
        note: note.trim() || undefined,
      },
      {
        onSuccess: () => {
          setAssetId('');
          setCategoryId('');
          setNote('');
        },
      },
    );
  const valid = type === 'new' ? !!categoryId || !!note.trim() : !!assetId;
  return (
    <div className='space-y-2'>
      <div className='grid gap-2 sm:grid-cols-3'>
        <SelectField
          aria-label='Request type'
          value={type}
          onChange={(e) => setType(e.target.value as AssetRequestType)}
          selectClassName={inputClass}
          options={Object.entries(REQUEST_TYPE_LABELS).map(([value, label]) => ({ value, label }))}
        />
        {type !== 'new' && (
          <SelectField
            aria-label='Which of your items'
            value={assetId}
            onChange={(e) => setAssetId(e.target.value)}
            selectClassName={inputClass}
            placeholder='Which of your items?'
            options={data.held.map((a) => ({ value: a.id, label: `${a.assetCode} · ${a.name}` }))}
          />
        )}
        {(type === 'new' || type === 'upgrade' || type === 'replacement') && (
          <SelectField
            aria-label='What kind'
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            selectClassName={inputClass}
            placeholder='What kind? (optional)'
            options={data.categories.map((c) => ({ value: c.id, label: c.name }))}
          />
        )}
      </div>
      <TextareaField
        aria-label='Note'
        rows={2}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder={type === 'new' ? 'What do you need and why' : 'Anything OPS should know'}
        textareaClassName={inputClass}
      />
      {type !== 'new' && data.held.length === 0 && (
        <p className='text-xs text-slate-500'>You don't hold anything to ask about.</p>
      )}
      {createAssetRequestError && (
        <p className='text-sm text-red-600'>{apiErrorMessage(createAssetRequestError)}</p>
      )}
      <div className='flex justify-end'>
        <PrimaryButton
          disabled={!valid}
          loading={isCreatingAssetRequest}
          onClick={send}
          className='px-3 py-1.5 disabled:opacity-40'
        >
          Send to OPS
        </PrimaryButton>
      </div>
    </div>
  );
};

export default RequestForm;
