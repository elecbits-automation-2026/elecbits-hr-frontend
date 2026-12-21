import { useState } from 'react';

import type { AssetIncidentKind } from '@typeDefs/services/api/ops.api.service.type';
import type { ReportProblemProps } from '@typeDefs/pages/Employee/Assets/MyAssets.page.type';
import {
  PrimaryButton,
  SecondaryButton,
  SubtleLinkButton,
} from '@components/Common/Buttons/Buttons.component';
import SelectField from '@components/Common/Form/SelectField.component';
import TextareaField from '@components/Common/Form/TextareaField.component';
import { INCIDENT_KIND_LABELS, inputClass } from '@constants/Common/ops.constants';
import { useReportIncident } from '@hooks/Employee/Assets/mutation/useReportIncident.hook';
import { apiErrorMessage } from '@utils/apiError';

const BTN = 'px-3 py-1.5 disabled:opacity-40';

/** Report damage / loss / theft of something I'm answerable for. */
const ReportProblem = ({ assetId }: ReportProblemProps) => {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<AssetIncidentKind>('damage');
  const [description, setDescription] = useState('');
  const { reportIncident, isReportingIncident, reportIncidentError, incidentReported } =
    useReportIncident(assetId);
  if (!open) {
    return (
      <SubtleLinkButton onClick={() => setOpen(true)} className='text-xs'>
        Report damage or loss
      </SubtleLinkButton>
    );
  }
  return (
    <div className='mt-2 space-y-2 rounded-lg bg-slate-50 p-3'>
      <SelectField
        aria-label='Kind'
        value={kind}
        onChange={(e) => setKind(e.target.value as AssetIncidentKind)}
        selectClassName={inputClass}
        options={Object.entries(INCIDENT_KIND_LABELS).map(([value, label]) => ({ value, label }))}
      />
      <TextareaField
        aria-label='What happened, when and where'
        rows={2}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder='What happened, when and where'
        textareaClassName={inputClass}
      />
      {reportIncidentError && (
        <p className='text-sm text-red-600'>{apiErrorMessage(reportIncidentError)}</p>
      )}
      {incidentReported && <p className='text-sm text-green-700'>Reported, OPS has been told.</p>}
      <div className='flex justify-end gap-2'>
        <SecondaryButton onClick={() => setOpen(false)} className={BTN}>
          Cancel
        </SecondaryButton>
        <PrimaryButton
          disabled={description.trim().length < 5}
          loading={isReportingIncident}
          onClick={() =>
            reportIncident(
              { kind, description },
              {
                onSuccess: () => {
                  setOpen(false);
                  setDescription('');
                },
              },
            )
          }
          className={BTN}
        >
          Report
        </PrimaryButton>
      </div>
    </div>
  );
};

export default ReportProblem;
