import { useState } from 'react';

import type { MyPolicy, PolicyCategory } from '@typeDefs/services/api/policies.api.service.type';
import * as policiesApi from '@services/api/policies.api.service';
import { apiErrorMessage } from '@utils/apiError';
import QueryError from '@components/Common/Utilities/QueryError.component';
import ModalShell from '@components/Common/Utilities/ModalShell.component';
import { openFile } from '@utils/download';
import {
  LinkButton,
  PrimaryButton,
  SecondaryButton,
} from '@components/Common/Buttons/Buttons.component';
import CheckboxField from '@components/Common/Form/CheckboxField.component';
import { CardListSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import { useAcknowledgePolicy } from '@hooks/Employee/Policies/mutation/useAcknowledgePolicy.hook';
import { useMyPolicies } from '@hooks/Employee/Policies/query/useMyPolicies.hook';

const CATEGORY_LABELS: Record<PolicyCategory, string> = {
  conduct: 'Conduct',
  handbook: 'Handbook',
  performance: 'Performance',
  time: 'Time',
  culture: 'Culture',
  other: 'Other',
};
const CATEGORY_ORDER: PolicyCategory[] = [
  'conduct',
  'handbook',
  'performance',
  'time',
  'culture',
  'other',
];

/** "Effective from 1 Dec 2026", or "Takes effect 1 Dec 2026" while still ahead. */
const effectiveLine = (iso: string) => {
  const day = new Date(`${iso}T00:00:00`);
  const label = day.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  return day.getTime() > Date.now() ? `Takes effect ${label}` : `Effective from ${label}`;
};

const stateChip = (p: MyPolicy) => {
  if (!p.ackRequired)
    return (
      <span className='rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500'>
        no sign-off needed
      </span>
    );
  switch (p.ack.state) {
    case 'ok':
      return (
        <span className='rounded-full bg-green-50 px-2 py-0.5 text-xs text-green-700'>
          acknowledged v{p.ack.ackedVersion}
        </span>
      );
    case 'stale':
      return (
        <span className='rounded-full bg-amber-50 px-2 py-0.5 text-xs text-amber-700'>
          updated, re-acknowledgement needed
        </span>
      );
    default:
      return (
        <span className='rounded-full bg-red-50 px-2 py-0.5 text-xs text-red-700'>
          not acknowledged
        </span>
      );
  }
};

/**
 * Confirm-with-a-checkbox modal: only name, version and time are recorded.
 * OPEN BEFORE ACKNOWLEDGE (refinement plan, client-side v1): when there is a
 * document, the checkbox stays locked until it has been opened from here; a
 * policy with no document can still be signed, with a warning.
 */
const AckModal = ({ policy, onClose }: { policy: MyPolicy; onClose: () => void }) => {
  const [read, setRead] = useState(false);
  const hasDoc = policy.hasDocument || Boolean(policy.docUrl);
  const [opened, setOpened] = useState(false);
  const mustOpen = hasDoc && !opened;

  const { acknowledgePolicy, isAcknowledgingPolicy, acknowledgePolicyError } = useAcknowledgePolicy(
    policy.id,
  );

  return (
    <ModalShell onClose={onClose}>
      <div className='w-full max-w-lg rounded-xl bg-white p-6 shadow-lg'>
        <h2 className='text-lg font-semibold text-slate-800'>
          {policy.title}{' '}
          <span className='text-sm font-normal text-slate-500'>v{policy.version}</span>
        </h2>
        {policy.ack.state === 'stale' && (
          <p className='mt-2 rounded-md bg-amber-50 p-3 text-xs text-amber-700'>
            You acknowledged v{policy.ack.ackedVersion}; the policy is now v{policy.version}. Your
            earlier signature stays on record, this signs the new version.
          </p>
        )}
        {policy.summary && <p className='mt-3 text-sm text-slate-600'>{policy.summary}</p>}
        {policy.hasDocument ? (
          <LinkButton
            onClick={() => {
              setOpened(true);
              void policiesApi.documentFile(policy.id).then(openFile);
            }}
            className='mt-3 inline-block hover:underline'
          >
            Open the document →
          </LinkButton>
        ) : policy.docUrl ? (
          <a
            href={policy.docUrl}
            target='_blank'
            rel='noreferrer'
            onClick={() => setOpened(true)}
            className='mt-3 inline-block text-sm text-brand-600 hover:underline'
          >
            Open the document →
          </a>
        ) : (
          <p className='mt-3 rounded-md bg-amber-50 p-3 text-xs text-amber-700'>
            HR hasn&rsquo;t attached the document yet. You can still acknowledge the summary above,
            or ask HR for the document first.
          </p>
        )}

        <CheckboxField
          checked={read}
          disabled={mustOpen}
          onChange={(e) => setRead(e.target.checked)}
          className='mt-4'
          label={
            <span className={mustOpen ? 'text-slate-500' : undefined}>
              I have read and understood this policy.
            </span>
          }
        />
        {mustOpen && (
          <p className='mt-1 text-xs text-slate-500'>Open the document first to acknowledge it.</p>
        )}
        <p className='mt-1 text-xs text-slate-500'>
          Only your name, the version and the time are recorded.
        </p>

        {acknowledgePolicyError && (
          <p className='mt-2 text-sm text-red-600'>{apiErrorMessage(acknowledgePolicyError)}</p>
        )}

        <div className='mt-4 flex justify-end gap-2'>
          <SecondaryButton onClick={onClose}>Not now</SecondaryButton>
          <PrimaryButton
            disabled={!read || mustOpen}
            loading={isAcknowledgingPolicy}
            loadingLabel='Signing…'
            onClick={() => acknowledgePolicy(undefined, { onSuccess: onClose })}
          >
            Acknowledge
          </PrimaryButton>
        </div>
      </div>
    </ModalShell>
  );
};

/** Own policy library: what applies, what's signed, what's waiting. */
const MyPoliciesPage = () => {
  const [signing, setSigning] = useState<MyPolicy | null>(null);
  const { policies: data, isLoadingPolicies: isLoading, policiesError: error } = useMyPolicies();

  if (isLoading) return <CardListSkeleton label='Loading policies' />;
  if (error) return <QueryError error={error} />;

  const all = data ?? [];
  const waiting = all.filter((p) => p.ackRequired && p.ack.state !== 'ok');

  return (
    <div className='w-full space-y-4'>
      <h1 className='text-2xl font-semibold text-slate-800'>Policies</h1>

      {waiting.length > 0 ? (
        <div className='rounded-xl border border-amber-200 bg-amber-50 p-4'>
          <p className='text-sm font-medium text-amber-800'>
            {waiting.length} {waiting.length === 1 ? 'policy is' : 'policies are'} waiting on you:{' '}
            {waiting.map((p) => p.title).join(', ')}
          </p>
          <PrimaryButton
            size='sm'
            onClick={() => setSigning(waiting[0]!)}
            className='mt-2 bg-amber-700 py-1.5 hover:bg-amber-700'
          >
            Start with “{waiting[0]!.title}”
          </PrimaryButton>
        </div>
      ) : (
        all.length > 0 && (
          <p className='text-sm text-green-700'>
            You are up to date on every policy that needs a sign-off.
          </p>
        )
      )}

      {all.length === 0 && (
        <p className='text-sm text-slate-500'>No policies have been published yet.</p>
      )}

      {CATEGORY_ORDER.filter((c) => all.some((p) => p.category === c)).map((cat) => (
        <div key={cat} className='rounded-xl border border-slate-200 bg-white p-5'>
          <h2 className='text-sm font-semibold uppercase tracking-wide text-slate-500'>
            {CATEGORY_LABELS[cat]}
          </h2>
          <div className='mt-3 divide-y divide-slate-100'>
            {all
              .filter((p) => p.category === cat)
              .map((p) => (
                <div key={p.id} className='flex flex-wrap items-center justify-between gap-2 py-3'>
                  <div className='min-w-0'>
                    <p className='font-medium text-slate-800'>
                      {p.code && (
                        <span className='mr-1.5 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs font-medium text-slate-500'>
                          {p.code}
                        </span>
                      )}
                      {p.title} <span className='text-xs text-slate-500'>v{p.version}</span>
                    </p>
                    {p.effectiveFrom && (
                      <p className='mt-0.5 text-xs text-slate-500'>
                        {effectiveLine(p.effectiveFrom)}
                      </p>
                    )}
                    {p.summary && <p className='mt-0.5 text-xs text-slate-500'>{p.summary}</p>}
                    {p.hasDocument ? (
                      <LinkButton
                        onClick={() => void policiesApi.documentFile(p.id).then(openFile)}
                        className='mt-0.5 inline-block text-xs hover:underline'
                      >
                        Open the document →
                      </LinkButton>
                    ) : p.docUrl ? (
                      <a
                        href={p.docUrl}
                        target='_blank'
                        rel='noreferrer'
                        className='mt-0.5 inline-block text-xs text-brand-600 hover:underline'
                      >
                        Open the document →
                      </a>
                    ) : (
                      <p className='mt-0.5 text-xs text-slate-500'>Not linked yet, ask HR.</p>
                    )}
                  </div>
                  <div className='flex shrink-0 items-center gap-2'>
                    {stateChip(p)}
                    {p.ackRequired && p.ack.state !== 'ok' && (
                      <PrimaryButton size='sm' className='py-1.5' onClick={() => setSigning(p)}>
                        Read & acknowledge
                      </PrimaryButton>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </div>
      ))}

      {signing && <AckModal policy={signing} onClose={() => setSigning(null)} />}
    </div>
  );
};

export default MyPoliciesPage;
