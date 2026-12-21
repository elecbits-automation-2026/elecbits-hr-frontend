import { LABEL_CLASS } from '@constants/Common/ui/form.constants';

/** A read-only fact HR owns (code, level, department, manager). */
const ProfileFact = ({ label, value }: { label: string; value: string }) => (
  <div>
    <div className={LABEL_CLASS}>{label}</div>
    <div className='mt-1 rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-500'>{value}</div>
  </div>
);

export default ProfileFact;
