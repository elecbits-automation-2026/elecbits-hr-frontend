import type { Me } from '@app-types/api.types';
import ModalShell from '@components/Common/Utilities/ModalShell.component';
import DocumentsPanel from '@components/Hrbp/EmployeeDocuments/DocumentsPanel.component';

/**
 * One person's documents, opened from their row on People. No Escape here: the add and
 * reject dialogs open on top, and Escape would close both.
 */
const PersonDocumentsModal = ({
  me,
  employee,
  onClose,
}: {
  me: Me;
  employee: { id: string; name: string };
  onClose: () => void;
}) => (
  <ModalShell>
    <div className='max-h-full w-full max-w-4xl space-y-4 overflow-y-auto rounded-xl bg-white p-6 shadow-lg'>
      <div className='flex items-center justify-between'>
        <h2 className='text-lg font-semibold text-slate-800'>Documents: {employee.name}</h2>
        <button
          type='button'
          onClick={onClose}
          aria-label='Close'
          className='text-sm text-slate-500 hover:text-slate-600'
        >
          ✕
        </button>
      </div>
      <DocumentsPanel me={me} employee={employee} />
    </div>
  </ModalShell>
);

export default PersonDocumentsModal;
