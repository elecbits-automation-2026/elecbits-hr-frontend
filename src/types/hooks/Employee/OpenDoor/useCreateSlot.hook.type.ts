import type * as openDoorApi from '@services/api/openDoor.api.service';

/** The body `POST /open-door/slots` takes. */
export type CreateSlotInput = Parameters<typeof openDoorApi.createSlot>[0];
