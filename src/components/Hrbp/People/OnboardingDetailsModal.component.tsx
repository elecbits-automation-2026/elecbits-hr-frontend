import { IconButton } from '@components/Common/Buttons/Buttons.component';
import ModalShell from '@components/Common/Utilities/ModalShell.component';
import OnboardingDetailsEditor from '@components/Common/Onboarding/OnboardingDetailsEditor.component';

/** HR's view of one person's onboarding record (People → Onboarding, or the person sheet). */
const OnboardingDetailsModal = ({
  employeeId,
  name,
  canEdit,
  onClose,
}: {
  employeeId: string;
  name: string;
  canEdit: boolean;
  onClose: () => void;
}) => (
  <ModalShell onClose={onClose}>
    <div className='max-h-full w-full max-w-2xl space-y-4 overflow-y-auto rounded-xl bg-white p-6 shadow-lg'>
      <div className='flex items-center justify-between'>
        <h2 className='text-lg font-semibold text-slate-800'>Onboarding: {name}</h2>
        <IconButton
          onClick={onClose}
          aria-label='Close'
          className='h-auto w-auto text-sm hover:bg-transparent hover:text-slate-600'
        >
          ✕
        </IconButton>
      </div>
      <OnboardingDetailsEditor target={employeeId} canEdit={canEdit} />
    </div>
  </ModalShell>
);

export default OnboardingDetailsModal;
