import type { AssetDetail, AssetOptions } from '@typeDefs/services/api/ops.api.service.type';
import type { Mode } from '@typeDefs/components/Ops/AssetDrawer.component.type';
import type { AssetActionValues } from '@typeDefs/hooks/Ops/Assets/useAssetAction.hook.type';
import {
  ASSET_STATUS_LABELS,
  CONDITION_LABELS,
  INCIDENT_KIND_LABELS,
  inputClass,
} from '@constants/Common/ops.constants';

import HandOverFields from './HandOverFields.component';
import SelectField from '@components/Common/Form/SelectField.component';

/** The controls for the chosen drawer action (everything above the note). */
const AssetActionFields = ({
  mode,
  a,
  options,
  v,
  set,
}: {
  mode: Exclude<Mode, null | 'edit'>;
  a: AssetDetail;
  options: AssetOptions;
  v: AssetActionValues;
  set: (k: keyof AssetActionValues, val: string) => void;
}) => (
  <>
    {(mode === 'issue' || mode === 'transfer') && (
      <HandOverFields options={options} a={a} v={v} set={set} />
    )}
    {mode === 'return' && (
      <>
        <SelectField
          aria-label='Condition on return'
          value={v.condition}
          onChange={(e) => set('condition', e.target.value)}
          selectClassName={inputClass}
        >
          {Object.entries(CONDITION_LABELS).map(([k, l]) => (
            <option key={k} value={k}>
              Condition on return: {l}
            </option>
          ))}
        </SelectField>
        <SelectField
          aria-label='Status after return'
          value={v.toStatus}
          onChange={(e) => set('toStatus', e.target.value)}
          selectClassName={inputClass}
        >
          <option value=''>Then: idle (damaged → needs repair)</option>
          <option value='idle'>Then: idle</option>
          <option value='in_use_shared'>Then: in use (shared)</option>
          <option value='needs_repair'>Then: needs repair</option>
        </SelectField>
      </>
    )}
    {mode === 'move' && (
      <SelectField
        aria-label='Move to zone'
        value={v.zoneId}
        onChange={(e) => set('zoneId', e.target.value)}
        selectClassName={inputClass}
      >
        <option value=''>Move to zone…</option>
        {options.zones
          .filter((z) => z.id !== a.zone.id)
          .map((z) => (
            <option key={z.id} value={z.id}>
              {z.name}
            </option>
          ))}
      </SelectField>
    )}
    {mode === 'status' && (
      <>
        <SelectField
          aria-label='Status'
          value={v.status}
          onChange={(e) => set('status', e.target.value)}
          selectClassName={inputClass}
        >
          {a.status !== 'assigned' &&
            (['idle', 'in_use_shared', 'needs_repair', 'scrapped'] as const)
              .filter((s) => s !== a.status)
              .map((s) => (
                <option key={s} value={s}>
                  {ASSET_STATUS_LABELS[s]}
                </option>
              ))}
          <option value='gifted'>Gifted</option>
        </SelectField>
        {a.status === 'assigned' && (
          <p className='text-xs text-slate-500'>
            Held by {a.holder?.name}, take it back first to change anything but a gift (which goes
            to them).
          </p>
        )}
        {v.status === 'gifted' && a.status !== 'assigned' && (
          <SelectField
            aria-label='Gifted to'
            value={v.giftedTo}
            onChange={(e) => set('giftedTo', e.target.value)}
            selectClassName={inputClass}
          >
            <option value=''>Gifted to…</option>
            {options.people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </SelectField>
        )}
        {(v.status === 'scrapped' || v.status === 'gifted') && (
          <p className='text-xs text-amber-700'>
            Final, it leaves the register (the record is kept). Say why below.
          </p>
        )}
      </>
    )}
    {mode === 'incident' && (
      <SelectField
        aria-label='Kind'
        value={v.kind}
        onChange={(e) => set('kind', e.target.value)}
        selectClassName={inputClass}
      >
        {Object.entries(INCIDENT_KIND_LABELS).map(([k, l]) => (
          <option key={k} value={k}>
            {l}
          </option>
        ))}
      </SelectField>
    )}
  </>
);

export default AssetActionFields;
