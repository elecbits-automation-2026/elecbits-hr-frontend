import { useState } from 'react';

import type { NominateModalProps } from '@typeDefs/pages/Employee/Recognition/Recognition.page.type';
import { PrimaryButton, SecondaryButton } from '@components/Common/Buttons/Buttons.component';
import CheckboxField from '@components/Common/Form/CheckboxField.component';
import SelectField from '@components/Common/Form/SelectField.component';
import TextareaField from '@components/Common/Form/TextareaField.component';
import ModalShell from '@components/Common/Utilities/ModalShell.component';
import { CITATION_MAX_LENGTH } from '@constants/Common/rules.constants';
import { CADENCE_LABEL, inr } from '@constants/Employee/recognition.constants';
import { usePublicSettings } from '@hooks/Common/usePublicSettings.hook';
import { useNominate } from '@hooks/Employee/Recognition/mutation/useNominate.hook';
import { useRecognitionCatalog } from '@hooks/Employee/Recognition/query/useRecognitionCatalog.hook';
import { useRecognitionDirectory } from '@hooks/Employee/Recognition/query/useRecognitionDirectory.hook';
import { apiErrorMessage } from '@utils/apiError';

/**
 * Nominate: a manager picks from their OWN reports (HR also sees the
 * self-governing top). A team award can name several of them, the value is
 * split equally. HR gives the final approval; it pays in next month's payslip.
 */
const NominateModal = ({ onClose }: NominateModalProps) => {
  const [picked, setPicked] = useState<string[]>([]);
  const [type, setType] = useState('');
  const [citation, setCitation] = useState('');
  const { citationMinLength } = usePublicSettings();

  const { nominees } = useRecognitionDirectory();
  const { catalog } = useRecognitionCatalog();
  const award = (catalog ?? []).find((a) => a.key === type) ?? catalog?.[0];
  const team = award?.team ?? false;

  const { nominate, isNominating, nominateError } = useNominate();
  const send = () =>
    nominate(
      {
        employeeIds: team ? picked : picked.slice(0, 1),
        type: award!.key,
        citation: citation.trim(),
      },
      { onSuccess: onClose },
    );

  const short = citation.trim().length < citationMinLength;
  const toggle = (id: string) =>
    setPicked((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]));
  const share = award && picked.length > 1 ? Math.floor(award.valueInr / picked.length) : null;

  return (
    <ModalShell onClose={onClose}>
      <div className='max-h-full w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-lg'>
        <h2 className='text-lg font-semibold text-slate-800'>Nominate</h2>
        <p className='mt-1 text-xs text-slate-500'>
          You can nominate people who report to you. HR gives the final approval; an approved award
          is paid in next month&rsquo;s payslip.
        </p>

        <SelectField
          label='Award'
          className='mt-4'
          value={award?.key ?? ''}
          onChange={(e) => {
            setType(e.target.value);
            setPicked((p) => p.slice(0, 1));
          }}
        >
          {(catalog ?? []).map((a) => (
            <option key={a.key} value={a.key}>
              {a.name} · {inr(a.valueInr)} · {CADENCE_LABEL[a.cadence]}
              {a.team ? ' · team' : ''}
            </option>
          ))}
        </SelectField>

        <div className='mt-3 text-sm'>
          {team ? (
            <div role='group' aria-labelledby='nominate-who'>
              <span id='nominate-who' className='text-slate-600'>
                Who (tick everyone on the team)
              </span>
              <div className='mt-1 max-h-48 space-y-1 overflow-y-auto rounded-md border border-slate-300 p-2'>
                {(nominees ?? []).map((p) => (
                  <CheckboxField
                    key={p.id}
                    checked={picked.includes(p.id)}
                    onChange={() => toggle(p.id)}
                    label={
                      <>
                        {p.name}
                        {p.designation && (
                          <span className='ml-2 text-xs text-slate-500'>{p.designation}</span>
                        )}
                      </>
                    }
                  />
                ))}
              </div>
            </div>
          ) : (
            <SelectField
              label='Who'
              value={picked[0] ?? ''}
              onChange={(e) => setPicked(e.target.value ? [e.target.value] : [])}
              placeholder='Choose…'
            >
              {(nominees ?? []).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} {p.designation ? `· ${p.designation}` : ''}
                </option>
              ))}
            </SelectField>
          )}
          {share !== null && (
            <span className='text-xs text-slate-500'>
              {inr(award!.valueInr)} split {picked.length} ways ≈ {inr(share)} each
            </span>
          )}
        </div>

        <TextareaField
          label='Why, they will read this'
          className='mt-3'
          value={citation}
          onChange={(e) => setCitation(e.target.value)}
          rows={4}
          maxLength={CITATION_MAX_LENGTH}
          placeholder='What did they do, and what did it change?'
          hint={
            <span className={short ? 'text-amber-600' : 'text-green-700'}>
              {citation.trim().length}/{citationMinLength} characters minimum ·{' '}
              {CITATION_MAX_LENGTH} max
            </span>
          }
        />

        {nominateError && (
          <p className='mt-2 text-sm text-red-600'>{apiErrorMessage(nominateError)}</p>
        )}

        <div className='mt-4 flex justify-end gap-2'>
          <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
          <PrimaryButton
            disabled={!award || picked.length === 0 || short}
            loading={isNominating}
            loadingLabel='Sending…'
            onClick={send}
          >
            Nominate
          </PrimaryButton>
        </div>
      </div>
    </ModalShell>
  );
};

export default NominateModal;
