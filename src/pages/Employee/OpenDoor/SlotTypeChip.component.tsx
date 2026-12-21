import type { OpenDoorSlotType } from '@typeDefs/services/api/openDoor.api.service.type';
import { SLOT_TYPE_CLASS, SLOT_TYPE_LABEL } from '@constants/Employee/openDoor.constants';

/** The kind of open door (HR, department head, skip level) as a chip. */
const SlotTypeChip = ({ type }: { type: OpenDoorSlotType }) => (
  <span className={`rounded-full px-2 py-0.5 text-xs ${SLOT_TYPE_CLASS[type]}`}>
    {SLOT_TYPE_LABEL[type]}
  </span>
);

export default SlotTypeChip;
