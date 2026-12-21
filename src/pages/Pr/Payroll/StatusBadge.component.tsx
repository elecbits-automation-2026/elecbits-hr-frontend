import type { PayrollRunStatus } from '@typeDefs/services/api/payroll.api.service.type';
import { STATUS_STYLES } from '@pages/Pr/Payroll/Payroll.data';

const StatusBadge = ({ status }: { status: PayrollRunStatus }) => (
  <span
    className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${STATUS_STYLES[status]}`}
  >
    {status}
  </span>
);

export default StatusBadge;
