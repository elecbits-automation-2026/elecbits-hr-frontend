import { useState } from 'react';

import { inputClass } from '@constants/Common/ops.constants';
import { apiErrorMessage } from '@utils/apiError';
import type { Category, Draft } from '@typeDefs/pages/Ops/Setup/OpsSetup.page.type';
import {
  LinkButton,
  PrimaryButton,
  SecondaryButton,
} from '@components/Common/Buttons/Buttons.component';
import { useOpsSetup } from '@hooks/Ops/Setup/query/useOpsSetup.hook';
import { useSaveCategory } from '@hooks/Ops/Setup/mutation/useSaveCategory.hook';
import InputField from '@components/Common/Form/InputField.component';
import SelectField from '@components/Common/Form/SelectField.component';
import CheckboxField from '@components/Common/Form/CheckboxField.component';

const blank: Draft = { name: '', codePrefix: '', kind: 'equipment', requiresGatePass: false };

/** One category row, or the add row (no `cat`). */
const CategoryRow = ({ cat }: { cat?: Category }) => {
  const [editing, setEditing] = useState(!cat);
  const [d, setD] = useState<Draft>(cat ?? blank);
  const { saveCategory, isSavingCategory, saveCategoryError } = useSaveCategory(cat, {
    onSuccess: () => {
      if (cat) setEditing(false);
      else setD(blank);
    },
  });

  if (!editing && cat) {
    return (
      <tr className='border-b border-slate-100'>
        <td className='py-2 pr-3 text-slate-800'>{cat.name}</td>
        <td className='py-2 pr-3 font-mono text-xs text-slate-500'>EB-{cat.codePrefix}-</td>
        <td className='py-2 pr-3 text-slate-600'>
          {cat.kind === 'lab' ? 'Lent (due date)' : 'Issued'}
        </td>
        <td className='py-2 pr-3 text-slate-600'>{cat.requiresGatePass ? 'Yes' : 'No'}</td>
        <td className='py-2 pr-3 text-slate-500'>{cat.assetCount}</td>
        <td className='py-2 text-right'>
          <LinkButton
            onClick={() => setEditing(true)}
            className='text-xs text-brand-700 hover:text-brand-700 hover:underline'
          >
            Edit
          </LinkButton>
        </td>
      </tr>
    );
  }
  return (
    <tr className='border-b border-slate-100 align-top'>
      <td className='py-2 pr-2'>
        <InputField
          aria-label='Category name'
          value={d.name}
          onChange={(e) => setD({ ...d, name: e.target.value })}
          placeholder='Category name'
          inputClassName={inputClass}
        />
      </td>
      <td className='py-2 pr-2'>
        <InputField
          aria-label='Code prefix'
          value={d.codePrefix}
          onChange={(e) => setD({ ...d, codePrefix: e.target.value.toUpperCase() })}
          placeholder='LAP'
          maxLength={6}
          inputClassName={`${inputClass} w-24 font-mono`}
        />
      </td>
      <td className='py-2 pr-2'>
        <SelectField
          aria-label='Kind'
          value={d.kind}
          // Gate passes are for lent items only, never laptops or other issued kit.
          onChange={(e) => {
            const kind = e.target.value as Draft['kind'];
            setD({ ...d, kind, requiresGatePass: kind === 'lab' && d.requiresGatePass });
          }}
          selectClassName={inputClass}
        >
          <option value='equipment'>Issued</option>
          <option value='lab'>Lent (due date)</option>
        </SelectField>
      </td>
      <td className='py-2 pr-2'>
        <div
          className='pt-2'
          title={d.kind === 'lab' ? undefined : 'Only lent items can go out on a gate pass'}
        >
          <CheckboxField
            disabled={d.kind !== 'lab'}
            checked={d.requiresGatePass}
            onChange={(e) => setD({ ...d, requiresGatePass: e.target.checked })}
            label='Gate pass'
          />
        </div>
      </td>
      <td />
      <td className='space-y-1 py-2 text-right'>
        <div className='flex justify-end gap-1'>
          {cat && (
            <SecondaryButton onClick={() => setEditing(false)} className='px-3 py-1.5'>
              Cancel
            </SecondaryButton>
          )}
          <PrimaryButton
            disabled={d.name.trim().length < 2 || d.codePrefix.length < 2}
            loading={isSavingCategory}
            onClick={() => saveCategory(d)}
            className='px-3 py-1.5'
          >
            {cat ? 'Save' : 'Add'}
          </PrimaryButton>
        </div>
        {saveCategoryError && (
          <p className='text-xs text-red-600'>{apiErrorMessage(saveCategoryError)}</p>
        )}
      </td>
    </tr>
  );
};

/**
 * OPS setup: asset categories (lent or issued, and whether they may leave on
 * a gate pass). There are no joiner kits by designation any more, OPS
 * decides each joiner's assets when the system tells them about the joiner.
 * Locations are the punch zones Admin manages.
 */
const OpsSetupPage = () => {
  const { opsSetup, opsSetupError } = useOpsSetup();

  return (
    <div className='w-full max-w-5xl space-y-6'>
      <div>
        <h1 className='text-2xl font-semibold text-slate-800'>OPS setup</h1>
        <p className='text-sm text-slate-500'>
          Locations are the punch zones (Admin → Punch zones). Here: what kinds of assets exist.
          When someone joins, you get a bell and decide which assets to give them.
        </p>
      </div>
      {opsSetupError && <p className='text-sm text-red-600'>{apiErrorMessage(opsSetupError)}</p>}

      {opsSetup && (
        <section className='space-y-2 rounded-xl border border-slate-200 bg-white p-4'>
          <h2 className='text-sm font-semibold text-slate-700'>Categories</h2>
          <p className='text-xs text-slate-500'>
            Lent categories need a due date when handed out and are chased when overdue. Only
            gate-pass categories can be taken out of a zone (never laptops).
          </p>
          <div className='overflow-x-auto'>
            <table className='w-full text-left text-sm'>
              <thead>
                <tr className='border-b border-slate-200 text-xs text-slate-500'>
                  <th className='py-2 pr-3 font-medium'>Name</th>
                  <th className='py-2 pr-3 font-medium'>Tag</th>
                  <th className='py-2 pr-3 font-medium'>Handed out as</th>
                  <th className='py-2 pr-3 font-medium'>Gate pass</th>
                  <th className='py-2 pr-3 font-medium'>Assets</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {opsSetup.categories.map((c) => (
                  <CategoryRow
                    key={`${c.id}:${c.name}:${c.codePrefix}:${c.kind}:${c.requiresGatePass}`}
                    cat={c}
                  />
                ))}
                <CategoryRow />
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};

export default OpsSetupPage;
