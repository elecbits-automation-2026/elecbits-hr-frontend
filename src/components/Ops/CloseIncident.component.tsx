import { useState } from 'react';

import type { AssetIncident } from '@typeDefs/services/api/ops.api.service.type';
import { inputClass } from '@constants/Common/ops.constants';
import { apiErrorMessage } from '@utils/apiError';
import { PrimaryButton, SecondaryButton } from '@components/Common/Buttons/Buttons.component';
import { useCloseIncident } from '@hooks/Ops/Assets/mutation/useCloseIncident.hook';
import TextareaField from '@components/Common/Form/TextareaField.component';
import CheckboxField from '@components/Common/Form/CheckboxField.component';

/**
 * Close an incident; a loss or theft can confirm the asset is gone. Pass `assetId` from the
 * drawer so the open asset reloads too.
 */
export const CloseIncident = ({
  incident,
  assetId,
}: {
  incident: AssetIncident;
  assetId?: string;
}) => {
  const [open, setOpen] = useState(false);
  const [outcome, setOutcome] = useState('');
  const [lost, setLost] = useState(false);
  const { closeIncident, isClosingIncident, closeIncidentError } = useCloseIncident(
    incident.id,
    assetId,
    { onSuccess: () => setOpen(false) },
  );
  if (!open) {
    return (
      <SecondaryButton onClick={() => setOpen(true)} className='px-3 py-1.5'>
        Close incident
      </SecondaryButton>
    );
  }
  return (
    <div className='mt-2 space-y-2'>
      <TextareaField
        aria-label='What was found / decided'
        rows={2}
        value={outcome}
        onChange={(e) => setOutcome(e.target.value)}
        placeholder='What was found / decided'
        textareaClassName={inputClass}
      />
      {incident.kind !== 'damage' && (
        <CheckboxField
          checked={lost}
          onChange={(e) => setLost(e.target.checked)}
          label='The asset is gone, mark it lost (final)'
        />
      )}
      {closeIncidentError && (
        <p className='text-sm text-red-600'>{apiErrorMessage(closeIncidentError)}</p>
      )}
      <div className='flex justify-end gap-2'>
        <SecondaryButton onClick={() => setOpen(false)} className='px-3 py-1.5'>
          Back
        </SecondaryButton>
        <PrimaryButton
          disabled={outcome.trim().length < 2 || isClosingIncident}
          onClick={() => closeIncident({ outcome, assetLost: lost })}
          className='px-3 py-1.5'
        >
          Close
        </PrimaryButton>
      </div>
    </div>
  );
};

export default CloseIncident;
