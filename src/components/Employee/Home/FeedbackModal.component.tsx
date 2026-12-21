import { useState } from 'react';

import type { FeedbackType } from '@typeDefs/services/api/feedback.api.service.type';
import {
  PrimaryButton,
  RowButton,
  SecondaryButton,
} from '@components/Common/Buttons/Buttons.component';
import TextareaField from '@components/Common/Form/TextareaField.component';
import { useSendFeedback } from '@hooks/Employee/Home/mutation/useSendFeedback.hook';
import { apiErrorMessage } from '@utils/apiError';
import ModalShell from '@components/Common/Utilities/ModalShell.component';
import type { FeedbackDraft } from '@typeDefs/components/Employee/Home/FeedbackModal.component.type';

/**
 * The human half of the feedback loop (user decision): the system DRAFTS the
 * note from an insight's evidence; this modal lets the manager edit, switch
 * the tone, and consciously send. Nothing goes out without this click.
 */
const FeedbackModal = ({ draft, onClose }: { draft: FeedbackDraft; onClose: () => void }) => {
  const [type, setType] = useState<FeedbackType>(draft.type);
  const [body, setBody] = useState(draft.body);

  const { sendFeedback, isSendingFeedback, sendFeedbackError } = useSendFeedback();
  const send = () =>
    sendFeedback(
      {
        employeeId: draft.recipient.id,
        type,
        body: body.trim(),
        ...(draft.evidence ? { evidence: draft.evidence } : {}),
      },
      { onSuccess: onClose },
    );

  return (
    <ModalShell onClose={onClose}>
      <div className='w-full max-w-lg rounded-xl bg-white p-6 shadow-lg'>
        <h2 className='text-lg font-semibold text-slate-800'>Note to {draft.recipient.name}</h2>
        {draft.evidence && (
          <p className='mt-1 text-xs text-slate-500'>Based on: {draft.evidence}</p>
        )}

        <div className='mt-4 flex gap-2'>
          {(['appreciation', 'concern'] as const).map((t) => (
            <RowButton
              key={t}
              onClick={() => setType(t)}
              className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
                type === t
                  ? t === 'appreciation'
                    ? 'bg-green-100 text-green-700'
                    : 'bg-amber-100 text-amber-700'
                  : 'bg-slate-100 text-slate-500'
              }`}
            >
              {t}
            </RowButton>
          ))}
        </div>

        <TextareaField
          aria-label='Feedback'
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={5}
          className='mt-3'
        />

        {sendFeedbackError && (
          <p className='mt-2 text-sm text-red-600'>{apiErrorMessage(sendFeedbackError)}</p>
        )}

        <div className='mt-4 flex justify-end gap-2'>
          <SecondaryButton onClick={onClose}>Discard</SecondaryButton>
          <PrimaryButton
            disabled={body.trim().length < 3}
            loading={isSendingFeedback}
            loadingLabel='Sending…'
            onClick={send}
          >
            Send note
          </PrimaryButton>
        </div>
      </div>
    </ModalShell>
  );
};

export default FeedbackModal;
