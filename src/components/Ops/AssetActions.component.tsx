import { useState } from 'react';

import type {
  AssetCondition,
  AssetDetail,
  AssetIncidentKind,
  AssetOptions,
} from '@typeDefs/services/api/ops.api.service.type';
import type { Mode } from '@typeDefs/components/Ops/AssetDrawer.component.type';
import type { AssetActionValues } from '@typeDefs/hooks/Ops/Assets/useAssetAction.hook.type';
import { DISPOSED, inputClass } from '@constants/Common/ops.constants';
import { apiErrorMessage } from '@utils/apiError';
import { PrimaryButton, SecondaryButton } from '@components/Common/Buttons/Buttons.component';
import { useAssetAction } from '@hooks/Ops/Assets/mutation/useAssetAction.hook';

import AssetActionFields from './AssetActionFields.component';
import AssetForm from './AssetForm.component';
import TextareaField from '@components/Common/Form/TextareaField.component';

/** What can be done to the asset now: the action buttons and the chosen action's form. */
const AssetActions = ({
  assetId,
  a,
  options,
}: {
  assetId: string;
  a: AssetDetail;
  options: AssetOptions;
}) => {
  const [mode, setMode] = useState<Mode>(null);
  const [v, setV] = useState<AssetActionValues>({
    employeeId: '',
    zoneId: '',
    dueOn: '',
    condition: 'good' as AssetCondition,
    toStatus: '',
    status: 'idle',
    giftedTo: '',
    note: '',
    kind: 'damage' as AssetIncidentKind,
  });
  const set = (k: keyof AssetActionValues, val: string) => setV((p) => ({ ...p, [k]: val }));

  const { runAssetAction, isRunningAssetAction, assetActionError, resetAssetAction } =
    useAssetAction(assetId, {
      onSuccess: () => {
        setMode(null);
        setV((p) => ({ ...p, employeeId: '', zoneId: '', dueOn: '', note: '', giftedTo: '' }));
      },
    });

  const disposed = DISPOSED.includes(a.status);
  const onPass = !!a.openPass;

  const actions: { mode: Exclude<Mode, null>; label: string; show: boolean }[] = [
    {
      mode: 'issue',
      label: a.category.kind === 'lab' ? 'Lend' : 'Issue',
      show: !disposed && !onPass && (a.status === 'idle' || a.status === 'in_use_shared'),
    },
    { mode: 'return', label: 'Take back', show: a.status === 'assigned' && !onPass },
    { mode: 'transfer', label: 'Hand over', show: a.status === 'assigned' && !onPass },
    { mode: 'move', label: 'Move zone', show: !disposed },
    { mode: 'status', label: 'Change status', show: !disposed && !onPass },
    { mode: 'incident', label: 'Report incident', show: !disposed },
    { mode: 'edit', label: 'Edit details', show: true },
  ];

  const canSubmit =
    (mode === 'issue' || mode === 'transfer'
      ? !!v.employeeId && (a.category.kind !== 'lab' || !!v.dueOn)
      : true) &&
    (mode === 'move' ? !!v.zoneId : true) &&
    (mode === 'incident' ? v.note.trim().length >= 5 : true) &&
    (mode === 'status' && (v.status === 'scrapped' || v.status === 'gifted')
      ? !!v.note.trim()
      : true);

  return (
    <div className='space-y-3'>
      <div className='flex flex-wrap gap-2'>
        {actions
          .filter((x) => x.show)
          .map((x) => {
            const ActionButton = mode === x.mode ? PrimaryButton : SecondaryButton;
            return (
              <ActionButton
                key={x.mode}
                onClick={() => {
                  resetAssetAction();
                  if (x.mode === 'status') {
                    // Start on an option the select actually offers.
                    set(
                      'status',
                      a.status === 'assigned'
                        ? 'gifted'
                        : a.status === 'idle'
                          ? 'in_use_shared'
                          : 'idle',
                    );
                  }
                  setMode(mode === x.mode ? null : x.mode);
                }}
                className='px-3 py-1.5'
              >
                {x.label}
              </ActionButton>
            );
          })}
      </div>
      {onPass && (
        <p className='text-xs text-slate-500'>
          Custody can't change while a gate pass is live, decide or close it on the Gate passes page
          first.
        </p>
      )}

      {mode === 'edit' && (
        <AssetForm
          options={options}
          asset={a}
          onSaved={() => setMode(null)}
          onCancel={() => setMode(null)}
        />
      )}

      {mode && mode !== 'edit' && (
        <div className='space-y-2 rounded-lg bg-slate-50 p-3'>
          <AssetActionFields mode={mode} a={a} options={options} v={v} set={set} />
          <TextareaField
            aria-label='Note'
            rows={2}
            value={v.note}
            onChange={(e) => set('note', e.target.value)}
            placeholder={mode === 'incident' ? 'What happened' : 'Note (optional)'}
            textareaClassName={inputClass}
          />
          {assetActionError && (
            <p className='text-sm text-red-600'>{apiErrorMessage(assetActionError)}</p>
          )}
          <div className='flex justify-end gap-2'>
            <SecondaryButton onClick={() => setMode(null)} className='px-3 py-1.5'>
              Cancel
            </SecondaryButton>
            <PrimaryButton
              disabled={!canSubmit}
              loading={isRunningAssetAction}
              loadingLabel='Saving…'
              onClick={() => runAssetAction({ mode, v })}
              className='px-3 py-1.5'
            >
              Confirm
            </PrimaryButton>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssetActions;
