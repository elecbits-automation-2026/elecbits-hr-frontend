import type { OpenDoorBookingStatus } from '@typeDefs/services/api/openDoor.api.service.type';
import { BOOKING_CLASS, BOOKING_LABEL } from '@constants/Employee/openDoor.constants';

/** A booking's status as a coloured chip. */
const BookingChip = ({ status }: { status: OpenDoorBookingStatus }) => (
  <span className={`rounded-full px-2 py-0.5 text-xs ${BOOKING_CLASS[status]}`}>
    {BOOKING_LABEL[status]}
  </span>
);

export default BookingChip;
