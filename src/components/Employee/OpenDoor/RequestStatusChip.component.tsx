import type { OpenDoorRequestStatus } from '@typeDefs/services/api/openDoor.api.service.type';
import { REQUEST_STATUS_LOOK } from '@constants/Employee/openDoor.constants';

/** A session request's status as a coloured chip. */
const RequestStatusChip = ({ status }: { status: OpenDoorRequestStatus }) => (
  <span
    className={`rounded-full px-2 py-0.5 text-xs font-medium ${REQUEST_STATUS_LOOK[status].cls}`}
  >
    {REQUEST_STATUS_LOOK[status].label}
  </span>
);

export default RequestStatusChip;
