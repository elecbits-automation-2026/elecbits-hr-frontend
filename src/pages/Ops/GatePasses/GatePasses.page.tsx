import { useState } from 'react';

import type { GatePass } from '@typeDefs/services/api/ops.api.service.type';
import {
  PASS_STATUS_CLASS,
  PASS_STATUS_LABELS,
  chipClass,
  fmtDay,
  fmtWhen,
  inputClass,
} from '@constants/Common/ops.constants';
import { apiErrorMessage } from '@utils/apiError';
import type { Tab } from '@typeDefs/pages/Ops/GatePasses/GatePasses.page.type';
import {
  PrimaryButton,
  RowButton,
  SecondaryButton,
} from '@components/Common/Buttons/Buttons.component';
import { CardListSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import { useGatePasses } from '@hooks/Ops/GatePasses/query/useGatePasses.hook';
import { useGatePassAction } from '@hooks/Ops/GatePasses/mutation/useGatePassAction.hook';
import InputField from '@components/Common/Form/InputField.component';

const PassCard = ({ p }: { p: GatePass }) => {
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState('');
  const { actOnGatePass, isActingOnGatePass, gatePassActionError } = useGatePassAction(p.id, {
    onSuccess: () => setDeclining(false),
  });
  const extended = p.returnOn !== p.originalReturnOn;

  return (
    <li className='space-y-2 rounded-lg border border-slate-200 bg-white p-4'>
      <div className='flex flex-wrap items-center gap-2'>
        <span
          className={`${chipClass} ${p.overdue ? 'bg-red-50 text-red-700' : PASS_STATUS_CLASS[p.status]}`}
        >
          {p.overdue ? 'Overdue' : PASS_STATUS_LABELS[p.status]}
        </span>
        <span className='font-mono text-xs text-slate-500'>{p.asset.assetCode}</span>
        <span className='font-medium text-slate-800'>{p.asset.name}</span>
        <span className='ml-auto text-xs text-slate-500'>{fmtWhen(p.createdAt)}</span>
      </div>
      <p className='text-sm text-slate-600'>
        <b>{p.holder.name}</b> → {p.destination} · {p.purpose}
      </p>
      <p className='text-xs text-slate-500'>
        From {p.asset.zone.name} · back by {fmtDay(p.returnOn)}
        {extended ? ` (first asked for ${fmtDay(p.originalReturnOn)})` : ''} · responsibility
        accepted {fmtWhen(p.disclaimerAcceptedAt)}
      </p>
      {p.declineReason && <p className='text-xs text-slate-500'>Declined: {p.declineReason}</p>}
      {p.returnedAt && (
        <p className='text-xs text-green-700'>
          Back {fmtWhen(p.returnedAt)}, confirmed by {p.returnedConfirmedBy?.name}
        </p>
      )}

      {p.status === 'requested' && !declining && (
        <div className='flex gap-2'>
          <PrimaryButton
            loading={isActingOnGatePass}
            onClick={() => actOnGatePass({ what: 'approve', reason })}
            className='px-3 py-1.5'
          >
            Approve, it may leave
          </PrimaryButton>
          <SecondaryButton onClick={() => setDeclining(true)} className='px-3 py-1.5'>
            Decline
          </SecondaryButton>
        </div>
      )}
      {declining && (
        <div className='space-y-2'>
          <InputField
            aria-label='Why (they see this)'
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder='Why (they see this)'
            inputClassName={inputClass}
          />
          <div className='flex justify-end gap-2'>
            <SecondaryButton onClick={() => setDeclining(false)} className='px-3 py-1.5'>
              Back
            </SecondaryButton>
            <PrimaryButton
              disabled={reason.trim().length < 2}
              loading={isActingOnGatePass}
              onClick={() => actOnGatePass({ what: 'decline', reason })}
              className='px-3 py-1.5'
            >
              Decline
            </PrimaryButton>
          </div>
        </div>
      )}
      {p.status === 'approved' && (
        <SecondaryButton
          loading={isActingOnGatePass}
          onClick={() => actOnGatePass({ what: 'back', reason })}
          className='px-3 py-1.5'
        >
          Mark back at {p.asset.zone.name}
        </SecondaryButton>
      )}
      {gatePassActionError && (
        <p className='text-sm text-red-600'>{apiErrorMessage(gatePassActionError)}</p>
      )}
    </li>
  );
};

/**
 * Gate passes for flagged categories (lab equipment, samples). Approval lets
 * the item leave; the requester is answerable for it until it is back. After
 * the return date the holder is asked "back or still out?" every 2 working
 * days, and after 5 OPS and their RM are told.
 */
const GatePassesPage = () => {
  const [tab, setTab] = useState<Tab>('requested');
  const { gatePasses, isLoadingGatePasses, gatePassesError } = useGatePasses();
  const all = gatePasses ?? [];
  const groups: Record<Tab, GatePass[]> = {
    requested: all.filter((p) => p.status === 'requested'),
    out: all.filter((p) => p.status === 'approved' && !p.overdue),
    overdue: all.filter((p) => p.overdue),
    closed: all.filter((p) => p.status === 'declined' || p.status === 'returned'),
  };
  const labels: Record<Tab, string> = {
    requested: 'Waiting for you',
    out: 'Out',
    overdue: 'Overdue',
    closed: 'Closed',
  };

  return (
    <div className='w-full max-w-4xl space-y-4'>
      <div>
        <h1 className='text-2xl font-semibold text-slate-800'>Gate passes</h1>
        <p className='text-sm text-slate-500'>
          Items leaving their zone. Only categories flagged in OPS setup can go out on a pass.
        </p>
      </div>
      <div className='flex flex-wrap gap-1 border-b border-slate-200'>
        {(Object.keys(labels) as Tab[]).map((t) => (
          <RowButton
            key={t}
            onClick={() => setTab(t)}
            className={`-mb-px gap-0 rounded-none border-b-2 px-3 py-2 text-sm ${
              tab === t
                ? 'border-brand-600 font-medium text-brand-700'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            {labels[t]}
            {t !== 'closed' && groups[t].length > 0 && (
              <span
                className={`ml-1.5 rounded-full px-1.5 text-xs ${t === 'overdue' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'}`}
              >
                {groups[t].length}
              </span>
            )}
          </RowButton>
        ))}
      </div>
      {isLoadingGatePasses && <CardListSkeleton label='Loading gate passes' />}
      {gatePassesError && (
        <p className='text-sm text-red-600'>{apiErrorMessage(gatePassesError)}</p>
      )}
      {gatePasses && groups[tab].length === 0 && (
        <p className='rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500'>
          Nothing here.
        </p>
      )}
      <ul className='space-y-3'>
        {groups[tab].map((p) => (
          <PassCard key={p.id} p={p} />
        ))}
      </ul>
    </div>
  );
};

export default GatePassesPage;
