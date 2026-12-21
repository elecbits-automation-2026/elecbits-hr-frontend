import type { AssetOptions } from '@typeDefs/services/api/ops.api.service.type';
import {
  CONDITION_LABELS,
  DISPOSED,
  PASS_STATUS_CLASS,
  chipClass,
  fmtDay,
} from '@constants/Common/ops.constants';
import { apiErrorMessage } from '@utils/apiError';
import { DetailSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import { useAsset } from '@hooks/Ops/Assets/query/useAsset.hook';

import AssetActions from './AssetActions.component';
import AssetHistory from './AssetHistory.component';
import StatusChip from './StatusChip.component';
import { RowButton, SubtleLinkButton } from '@components/Common/Buttons/Buttons.component';

// Kept here too, so existing imports of these from the drawer keep working.
export { StatusChip } from './StatusChip.component';
export { CloseIncident } from './CloseIncident.component';

const Row = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className='flex gap-2 text-sm'>
    <span className='w-32 shrink-0 text-slate-500'>{label}</span>
    <span className='text-slate-700'>{value}</span>
  </div>
);

/**
 * One asset: details, what can be done to it now, incidents, gate passes and
 * its full history. OPS only.
 */
const AssetDrawer = ({
  assetId,
  options,
  onClose,
}: {
  assetId: string;
  options: AssetOptions;
  onClose: () => void;
}) => {
  const { asset: a, isLoadingAsset, assetError } = useAsset(assetId);
  const disposed = a ? DISPOSED.includes(a.status) : false;

  return (
    <div className='fixed inset-0 z-50 flex justify-end bg-slate-900/30'>
      <RowButton aria-label='Close' className='flex-1 cursor-default' onClick={onClose} />
      <div className='h-full w-full max-w-xl space-y-5 overflow-y-auto bg-white p-6 shadow-xl'>
        <div className='flex justify-end'>
          <SubtleLinkButton onClick={onClose} className='text-sm'>
            Close ✕
          </SubtleLinkButton>
        </div>
        {isLoadingAsset && <DetailSkeleton label='Loading asset' />}
        {assetError && <p className='text-sm text-red-600'>{apiErrorMessage(assetError)}</p>}
        {a && (
          <>
            <div className='space-y-1'>
              <p className='font-mono text-xs text-slate-500'>{a.assetCode}</p>
              <h2 className='text-lg font-semibold text-slate-800'>{a.name}</h2>
              <div className='flex flex-wrap items-center gap-2'>
                <StatusChip status={a.status} />
                {a.openPass && (
                  <span
                    className={`${chipClass} ${a.openPass.overdue ? 'bg-red-50 text-red-700' : PASS_STATUS_CLASS[a.openPass.status]}`}
                  >
                    {a.openPass.status === 'approved'
                      ? `Off premises with ${a.openPass.holder.name} until ${fmtDay(a.openPass.returnOn)}`
                      : `Gate pass requested by ${a.openPass.holder.name}`}
                  </span>
                )}
                {a.loanOverdue && (
                  <span className={`${chipClass} bg-red-50 text-red-700`}>Loan overdue</span>
                )}
              </div>
            </div>

            <div className='space-y-1.5 rounded-lg border border-slate-200 p-4'>
              <Row
                label='Category'
                value={`${a.category.name}${a.category.kind === 'lab' ? ' (lent)' : ''}`}
              />
              <Row label='Zone' value={a.zone.name} />
              <Row label='Held by' value={a.holder?.name ?? 'Nobody, belongs to the zone'} />
              {a.loanDueOn && <Row label='Due back' value={fmtDay(a.loanDueOn)} />}
              <Row label='Condition' value={CONDITION_LABELS[a.condition]} />
              <Row
                label='Make / model'
                value={[a.make, a.model].filter(Boolean).join(' ') || '-'}
              />
              <Row label='Serial' value={a.serialNo ?? '-'} />
              <Row
                label='Purchased'
                value={`${fmtDay(a.purchasedOn)}${a.purchaseCost !== null ? ` · ₹${a.purchaseCost.toLocaleString('en-IN')}` : ''}${a.vendor ? ` · ${a.vendor}` : ''}`}
              />
              <Row label='Warranty until' value={fmtDay(a.warrantyUntil)} />
              {a.notes && <Row label='Notes' value={a.notes} />}
              {disposed && (
                <Row
                  label='Left the register'
                  value={`${fmtDay(a.disposedOn)}${a.giftedTo ? ` · to ${a.giftedTo.name}` : ''}, ${a.disposeReason ?? ''}`}
                />
              )}
            </div>

            <AssetActions assetId={assetId} a={a} options={options} />

            <AssetHistory assetId={assetId} a={a} />
          </>
        )}
      </div>
    </div>
  );
};

export default AssetDrawer;
