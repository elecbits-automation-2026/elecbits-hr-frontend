import { useState } from 'react';

import type {
  Asset,
  AssetCondition,
  AssetRequest,
} from '@typeDefs/services/api/ops.api.service.type';
import {
  CONDITION_LABELS,
  REQUEST_STATUS_CLASS,
  REQUEST_STATUS_LABELS,
  REQUEST_TYPE_LABELS,
  chipClass,
  fmtWhen,
  inputClass,
  opsToday,
} from '@constants/Common/ops.constants';
import { apiErrorMessage } from '@utils/apiError';
import { PrimaryButton, SecondaryButton } from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import { CardListSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import { useAssets } from '@hooks/Ops/Assets/query/useAssets.hook';
import { useRequestQueue } from '@hooks/Ops/Requests/query/useRequestQueue.hook';
import { useRequestAction } from '@hooks/Ops/Requests/mutation/useRequestAction.hook';
import type { RequestActionVars } from '@typeDefs/hooks/Ops/Requests/useRequestAction.hook.type';
import SelectField from '@components/Common/Form/SelectField.component';
import TextareaField from '@components/Common/Form/TextareaField.component';
import CheckboxField from '@components/Common/Form/CheckboxField.component';

const ISSUES = new Set(['new', 'upgrade', 'replacement']);
const TAKES_BACK = new Set(['upgrade', 'replacement', 'return']);

/** One request: pick it up, decline it, or fulfil it (issue / take back in one go). */
const RequestCard = ({ r, stock }: { r: AssetRequest; stock: Asset[] }) => {
  const [mode, setMode] = useState<null | 'fulfil' | 'decline'>(null);
  const [issueAssetId, setIssueAssetId] = useState('');
  const [dueOn, setDueOn] = useState('');
  const [condition, setCondition] = useState<AssetCondition>('good');
  const [note, setNote] = useState('');
  const closed = r.status === 'fulfilled' || r.status === 'declined';
  const needsIssue = ISSUES.has(r.type);
  const chosen = stock.find((a) => a.id === issueAssetId);
  // Offer the requested category first, then everything else that's free.
  const choices = [...stock].sort(
    (a, b) => Number(b.category.id === r.category?.id) - Number(a.category.id === r.category?.id),
  );

  const { actOnRequest, isActingOnRequest, requestActionError } = useRequestAction(r.id, {
    onSuccess: () => setMode(null),
  });
  const act = (what: RequestActionVars['what']) =>
    actOnRequest({
      what,
      note,
      fulfil: {
        ...(needsIssue ? { issueAssetId } : {}),
        ...(chosen?.category.kind === 'lab' ? { dueOn } : {}),
        ...(TAKES_BACK.has(r.type) ? { returnCondition: condition } : {}),
        note: note.trim() || undefined,
      },
    });

  return (
    <li className='space-y-2 rounded-lg border border-slate-200 bg-white p-4'>
      <div className='flex flex-wrap items-center gap-2'>
        <span className={`${chipClass} ${REQUEST_STATUS_CLASS[r.status]}`}>
          {REQUEST_STATUS_LABELS[r.status]}
        </span>
        <span className='font-medium text-slate-800'>{REQUEST_TYPE_LABELS[r.type]}</span>
        <span className='text-sm text-slate-600'>, {r.requestedBy.name}</span>
        <span className='ml-auto text-xs text-slate-500'>{fmtWhen(r.createdAt)}</span>
      </div>
      <p className='text-sm text-slate-600'>
        {r.asset && (
          <>
            About <span className='font-mono text-xs'>{r.asset.assetCode}</span> {r.asset.name}
            .{' '}
          </>
        )}
        {r.category && <>Wants: {r.category.name}. </>}
        {r.note}
      </p>
      {r.handlerNote && (
        <p className='text-xs text-slate-500'>
          {r.handledBy?.name}: {r.handlerNote}
        </p>
      )}
      {r.fulfilledAsset && (
        <p className='text-xs text-green-700'>
          Issued {r.fulfilledAsset.assetCode} {r.fulfilledAsset.name}
        </p>
      )}

      {!closed && !mode && (
        <div className='flex flex-wrap gap-2'>
          {r.status === 'open' && (
            <SecondaryButton
              loading={isActingOnRequest}
              onClick={() => act('pick')}
              className='px-3 py-1.5'
            >
              Pick up
            </SecondaryButton>
          )}
          <PrimaryButton onClick={() => setMode('fulfil')} className='px-3 py-1.5'>
            {needsIssue ? 'Fulfil, hand over' : r.type === 'return' ? 'Take it back' : 'Mark done'}
          </PrimaryButton>
          <SecondaryButton onClick={() => setMode('decline')} className='px-3 py-1.5'>
            Decline
          </SecondaryButton>
        </div>
      )}

      {mode && (
        <div className='space-y-2 rounded-lg bg-slate-50 p-3'>
          {mode === 'fulfil' && needsIssue && (
            <>
              <SelectField
                aria-label='Asset to hand over'
                value={issueAssetId}
                onChange={(e) => setIssueAssetId(e.target.value)}
                selectClassName={inputClass}
              >
                <option value=''>Hand over which asset? (idle or shared)</option>
                {choices.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.assetCode} · {a.name} · {a.category.name} · {a.zone.name}
                  </option>
                ))}
              </SelectField>
              {chosen?.category.kind === 'lab' && (
                <InputField
                  label='Lent until'
                  type='date'
                  min={opsToday()}
                  value={dueOn}
                  onChange={(e) => setDueOn(e.target.value)}
                  inputClassName='focus:border-brand-500 focus:outline-none'
                />
              )}
            </>
          )}
          {mode === 'fulfil' && TAKES_BACK.has(r.type) && r.asset && (
            <SelectField
              aria-label='Condition'
              value={condition}
              onChange={(e) => setCondition(e.target.value as AssetCondition)}
              selectClassName={inputClass}
            >
              {Object.entries(CONDITION_LABELS).map(([k, l]) => (
                <option key={k} value={k}>
                  {r.asset!.assetCode} comes back: {l}
                </option>
              ))}
            </SelectField>
          )}
          <TextareaField
            aria-label='Note'
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={mode === 'decline' ? 'Why (they see this)' : 'Note for them (optional)'}
            textareaClassName={inputClass}
          />
          {requestActionError && (
            <p className='text-sm text-red-600'>{apiErrorMessage(requestActionError)}</p>
          )}
          <div className='flex justify-end gap-2'>
            <SecondaryButton onClick={() => setMode(null)} className='px-3 py-1.5'>
              Back
            </SecondaryButton>
            <PrimaryButton
              loading={isActingOnRequest}
              disabled={
                (mode === 'decline' && !note.trim()) ||
                (mode === 'fulfil' && needsIssue && !issueAssetId) ||
                (mode === 'fulfil' && chosen?.category.kind === 'lab' && !dueOn)
              }
              onClick={() => act(mode)}
              className='px-3 py-1.5'
            >
              Confirm
            </PrimaryButton>
          </div>
        </div>
      )}
    </li>
  );
};

/**
 * The OPS request queue: new assets, upgrades, replacements, repairs and
 * returns. Fulfilling an upgrade / replacement hands over the new item and
 * takes the old one back in the same step.
 */
const RequestQueuePage = () => {
  const [showClosed, setShowClosed] = useState(false);
  const { requests, isLoadingRequests, requestsError } = useRequestQueue();
  const { assets } = useAssets();
  const free = (assets ?? []).filter(
    (a) => (a.status === 'idle' || a.status === 'in_use_shared') && !a.openPass,
  );
  const rows = (requests ?? []).filter(
    (r) => showClosed || r.status === 'open' || r.status === 'in_progress',
  );

  return (
    <div className='w-full max-w-4xl space-y-4'>
      <div className='flex flex-wrap items-end justify-between gap-2'>
        <div>
          <h1 className='text-2xl font-semibold text-slate-800'>Asset requests</h1>
          <p className='text-sm text-slate-500'>
            What people have asked OPS for. Anyone with the Operations / assets team role can pick
            one up.
          </p>
        </div>
        <CheckboxField
          checked={showClosed}
          onChange={(e) => setShowClosed(e.target.checked)}
          label='Show done and declined'
        />
      </div>
      {isLoadingRequests && <CardListSkeleton label='Loading requests' />}
      {requestsError && <p className='text-sm text-red-600'>{apiErrorMessage(requestsError)}</p>}
      {requests && rows.length === 0 && (
        <p className='rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500'>
          Nothing waiting.
        </p>
      )}
      <ul className='space-y-3'>
        {rows.map((r) => (
          <RequestCard key={r.id} r={r} stock={free} />
        ))}
      </ul>
    </div>
  );
};

export default RequestQueuePage;
