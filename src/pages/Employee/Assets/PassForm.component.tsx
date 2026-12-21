import { useId, useState } from 'react';

import type { AssetsFormProps } from '@typeDefs/pages/Employee/Assets/MyAssets.page.type';
import { PrimaryButton } from '@components/Common/Buttons/Buttons.component';
import CheckboxField from '@components/Common/Form/CheckboxField.component';
import InputField from '@components/Common/Form/InputField.component';
import SelectField from '@components/Common/Form/SelectField.component';
import { inputClass, opsToday } from '@constants/Common/ops.constants';
import { useRequestGatePass } from '@hooks/Employee/Assets/mutation/useRequestGatePass.hook';
import { apiErrorMessage } from '@utils/apiError';

const BLANK_PASS = { assetId: '', purpose: '', destination: '', returnOn: '', ok: false };

/** Ask for a gate pass to take lab equipment, a product or a sample out. */
const PassForm = ({ data }: AssetsFormProps) => {
  const [f, setF] = useState(BLANK_PASS);
  const backById = useId();
  const { requestGatePass, isRequestingGatePass, requestGatePassError } = useRequestGatePass();
  if (data.passable.length === 0) {
    return (
      <p className='text-sm text-slate-500'>
        Nothing you can take out right now. Gate passes are for lab equipment, products and samples
        , not laptops.
      </p>
    );
  }
  const valid =
    !!f.assetId &&
    f.purpose.trim().length >= 3 &&
    f.destination.trim().length >= 2 &&
    !!f.returnOn &&
    f.ok;
  const send = () =>
    requestGatePass(
      {
        assetId: f.assetId,
        purpose: f.purpose.trim(),
        destination: f.destination.trim(),
        returnOn: f.returnOn,
        disclaimerAccepted: true,
      },
      { onSuccess: () => setF(BLANK_PASS) },
    );
  return (
    <div className='space-y-2'>
      <div className='grid gap-2 sm:grid-cols-2'>
        <SelectField
          aria-label='Which item'
          value={f.assetId}
          onChange={(e) => setF({ ...f, assetId: e.target.value })}
          selectClassName={inputClass}
          placeholder='Which item?'
        >
          {data.passable.map((a) => (
            <option key={a.id} value={a.id}>
              {a.assetCode} · {a.name} · {a.zone}
              {a.mine ? ' (yours)' : ''}
            </option>
          ))}
        </SelectField>
        <div className='flex items-center gap-2 text-sm text-slate-600'>
          <label htmlFor={backById}>Back by</label>
          <InputField
            id={backById}
            type='date'
            min={opsToday()}
            value={f.returnOn}
            onChange={(e) => setF({ ...f, returnOn: e.target.value })}
            className='w-full'
            inputClassName={inputClass}
          />
        </div>
        <InputField
          aria-label='Where is it going'
          value={f.destination}
          onChange={(e) => setF({ ...f, destination: e.target.value })}
          placeholder='Where is it going'
          inputClassName={inputClass}
        />
        <InputField
          aria-label='Why'
          value={f.purpose}
          onChange={(e) => setF({ ...f, purpose: e.target.value })}
          placeholder='Why'
          inputClassName={inputClass}
        />
      </div>
      <CheckboxField
        checked={f.ok}
        onChange={(e) => setF({ ...f, ok: e.target.checked })}
        className='rounded-lg bg-amber-50 p-3'
        label={<span className='text-amber-900'>{data.disclaimer}</span>}
      />
      {requestGatePassError && (
        <p className='text-sm text-red-600'>{apiErrorMessage(requestGatePassError)}</p>
      )}
      <div className='flex justify-end'>
        <PrimaryButton
          disabled={!valid}
          loading={isRequestingGatePass}
          onClick={send}
          className='px-3 py-1.5 disabled:opacity-40'
        >
          Request gate pass
        </PrimaryButton>
      </div>
    </div>
  );
};

export default PassForm;
