import { useState, type FormEvent } from 'react';

import { DangerButton, SecondaryButton } from '@components/Common/Buttons/Buttons.component';
import TextareaField from '@components/Common/Form/TextareaField.component';
import ModalShell from '@components/Common/Utilities/ModalShell.component';
import { useReviewEmployeeDocument } from '@hooks/Hrbp/EmployeeDocuments/mutation/useReviewEmployeeDocument.hook';
import type { RejectDocumentModalProps } from '@typeDefs/components/Hrbp/EmployeeDocuments/RejectDocumentModal.component.type';

/** Reject a document, with the reason its owner will read. */
const RejectDocumentModal = ({ document, onClose }: RejectDocumentModalProps) => {
  const [reason, setReason] = useState('');
  const { reviewEmployeeDocument, isReviewingEmployeeDocument } = useReviewEmployeeDocument();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    reviewEmployeeDocument(
      { id: document.id, status: 'rejected', remarks: reason.trim() },
      { onSuccess: onClose },
    );
  };

  return (
    <ModalShell onClose={onClose}>
      <form onSubmit={submit} className='w-full max-w-md space-y-4 rounded-xl bg-white p-6'>
        <h2 className='text-lg font-semibold text-slate-800'>
          Reject {document.documentType.name} from {document.employee.name}
        </h2>
        <TextareaField
          label='What is wrong with it?'
          required
          rows={3}
          maxLength={1000}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
        <div className='flex justify-end gap-2'>
          <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
          <DangerButton
            type='submit'
            loading={isReviewingEmployeeDocument}
            disabled={!reason.trim()}
          >
            Reject
          </DangerButton>
        </div>
      </form>
    </ModalShell>
  );
};

export default RejectDocumentModal;
