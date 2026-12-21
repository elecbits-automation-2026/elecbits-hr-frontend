import { useState, type FormEvent } from 'react';

import type {
  Asset,
  AssetCondition,
  AssetInput,
  AssetOptions,
} from '@typeDefs/services/api/ops.api.service.type';
import { CONDITION_LABELS, opsToday } from '@constants/Common/ops.constants';
import { apiErrorMessage } from '@utils/apiError';
import { PrimaryButton, SecondaryButton } from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import SelectField from '@components/Common/Form/SelectField.component';
import TextareaField from '@components/Common/Form/TextareaField.component';
import { useSaveAsset } from '@hooks/Ops/Assets/mutation/useSaveAsset.hook';

/** The focus ring the OPS inputs always had. */
const FOCUS = 'focus:border-brand-500 focus:outline-none';

const orNull = (v: string) => (v.trim() === '' ? null : v.trim());

/**
 * Register a new asset, or edit one's details. A new asset can be handed to
 * someone straight away (how an existing allocation is brought in); after
 * that, custody only changes through the drawer's actions.
 */
const AssetForm = ({
  options,
  asset,
  onSaved,
  onCancel,
}: {
  options: AssetOptions;
  asset?: Asset;
  onSaved: (a: Asset) => void;
  onCancel: () => void;
}) => {
  const editing = !!asset;
  const [f, setF] = useState({
    assetCode: asset?.assetCode ?? '',
    name: asset?.name ?? '',
    categoryId: asset?.category.id ?? options.categories[0]?.id ?? '',
    zoneId: asset?.zone.id ?? options.zones[0]?.id ?? '',
    status: 'idle' as 'idle' | 'in_use_shared' | 'needs_repair',
    holderId: '',
    loanDueOn: '',
    make: asset?.make ?? '',
    model: asset?.model ?? '',
    serialNo: asset?.serialNo ?? '',
    purchasedOn: asset?.purchasedOn ?? '',
    purchaseCost: asset?.purchaseCost?.toString() ?? '',
    vendor: asset?.vendor ?? '',
    warrantyUntil: asset?.warrantyUntil ?? '',
    condition: (asset?.condition ?? 'good') as AssetCondition,
    notes: asset?.notes ?? '',
  });
  const set = (k: keyof typeof f) => (v: string) => setF((p) => ({ ...p, [k]: v }));
  const category = options.categories.find((c) => c.id === f.categoryId);

  const { saveAsset, isSavingAsset, saveAssetError } = useSaveAsset(asset, {
    onSuccess: onSaved,
  });

  const payload = (): Partial<AssetInput> => {
    const details: Partial<AssetInput> = {
      name: f.name.trim(),
      categoryId: f.categoryId,
      make: orNull(f.make),
      model: orNull(f.model),
      serialNo: orNull(f.serialNo),
      purchasedOn: orNull(f.purchasedOn),
      purchaseCost: f.purchaseCost.trim() === '' ? null : Number(f.purchaseCost),
      vendor: orNull(f.vendor),
      warrantyUntil: orNull(f.warrantyUntil),
      condition: f.condition,
      notes: orNull(f.notes),
    };
    if (editing) {
      return {
        ...details,
        ...(f.assetCode.trim() && f.assetCode.trim() !== asset.assetCode
          ? { assetCode: f.assetCode.trim() }
          : {}),
      };
    }
    return {
      ...(details as AssetInput),
      zoneId: f.zoneId,
      ...(f.assetCode.trim() ? { assetCode: f.assetCode.trim() } : {}),
      ...(f.holderId
        ? {
            holderId: f.holderId,
            ...(category?.kind === 'lab' ? { loanDueOn: f.loanDueOn } : {}),
          }
        : { status: f.status }),
    };
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    saveAsset(payload());
  };

  return (
    <form onSubmit={submit} className='space-y-3'>
      <div className='grid gap-3 sm:grid-cols-2'>
        <InputField
          label='Name'
          required
          value={f.name}
          onChange={(e) => set('name')(e.target.value)}
          placeholder='ThinkPad E14 Gen 5'
          inputClassName={FOCUS}
        />
        <InputField
          label='Asset tag'
          value={f.assetCode}
          onChange={(e) => set('assetCode')(e.target.value)}
          placeholder={editing ? '' : `Blank = next EB-${category?.codePrefix ?? 'XXX'}-0001`}
          inputClassName={FOCUS}
        />
        <SelectField
          label='Category'
          value={f.categoryId}
          onChange={(e) => set('categoryId')(e.target.value)}
          selectClassName={FOCUS}
        >
          {options.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
              {c.kind === 'lab' ? ' (lent)' : ''}
              {c.requiresGatePass ? ' · gate pass' : ''}
            </option>
          ))}
        </SelectField>
        {!editing && (
          <SelectField
            label='Zone'
            value={f.zoneId}
            onChange={(e) => set('zoneId')(e.target.value)}
            selectClassName={FOCUS}
            options={options.zones.map((z) => ({ value: z.id, label: z.name }))}
          />
        )}
        {!editing && (
          <SelectField
            label='Held by (optional)'
            value={f.holderId}
            onChange={(e) => set('holderId')(e.target.value)}
            selectClassName={FOCUS}
          >
            <option value=''>Nobody, it belongs to the zone</option>
            {options.people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
                {p.designation ? ` · ${p.designation}` : ''}
              </option>
            ))}
          </SelectField>
        )}
        {!editing && !f.holderId && (
          <SelectField
            label='Status'
            value={f.status}
            onChange={(e) => set('status')(e.target.value)}
            selectClassName={FOCUS}
          >
            <option value='idle'>Idle</option>
            <option value='in_use_shared'>In use (shared, router, printer…)</option>
            <option value='needs_repair'>Needs repair</option>
          </SelectField>
        )}
        {!editing && f.holderId && category?.kind === 'lab' && (
          <InputField
            label='Due back on'
            required
            type='date'
            min={opsToday()}
            value={f.loanDueOn}
            onChange={(e) => set('loanDueOn')(e.target.value)}
            inputClassName={FOCUS}
          />
        )}
        <InputField
          label='Make'
          value={f.make}
          onChange={(e) => set('make')(e.target.value)}
          inputClassName={FOCUS}
        />
        <InputField
          label='Model'
          value={f.model}
          onChange={(e) => set('model')(e.target.value)}
          inputClassName={FOCUS}
        />
        <InputField
          label='Serial number'
          value={f.serialNo}
          onChange={(e) => set('serialNo')(e.target.value)}
          inputClassName={FOCUS}
        />
        <SelectField
          label='Condition'
          value={f.condition}
          onChange={(e) => set('condition')(e.target.value)}
          selectClassName={FOCUS}
          options={Object.entries(CONDITION_LABELS).map(([k, v]) => ({ value: k, label: v }))}
        />
        <InputField
          label='Purchased on'
          type='date'
          value={f.purchasedOn}
          onChange={(e) => set('purchasedOn')(e.target.value)}
          inputClassName={FOCUS}
        />
        <InputField
          label='Purchase cost (₹)'
          type='number'
          min={0}
          step='0.01'
          value={f.purchaseCost}
          onChange={(e) => set('purchaseCost')(e.target.value)}
          inputClassName={FOCUS}
        />
        <InputField
          label='Vendor'
          value={f.vendor}
          onChange={(e) => set('vendor')(e.target.value)}
          inputClassName={FOCUS}
        />
        <InputField
          label='Warranty until'
          type='date'
          value={f.warrantyUntil}
          onChange={(e) => set('warrantyUntil')(e.target.value)}
          inputClassName={FOCUS}
        />
      </div>
      <TextareaField
        label='Notes'
        rows={2}
        value={f.notes}
        onChange={(e) => set('notes')(e.target.value)}
        textareaClassName={FOCUS}
      />
      {saveAssetError && <p className='text-sm text-red-600'>{apiErrorMessage(saveAssetError)}</p>}
      <div className='flex justify-end gap-2'>
        <SecondaryButton onClick={onCancel} className='px-3 py-1.5'>
          Cancel
        </SecondaryButton>
        <PrimaryButton
          type='submit'
          loading={isSavingAsset}
          loadingLabel='Saving…'
          className='px-3 py-1.5'
        >
          {editing ? 'Save changes' : 'Add asset'}
        </PrimaryButton>
      </div>
    </form>
  );
};

export default AssetForm;
