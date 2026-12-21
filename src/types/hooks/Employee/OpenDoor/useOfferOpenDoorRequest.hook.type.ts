import type * as openDoorApi from '@services/api/openDoor.api.service';

/** The time a host offers: date, start, end and an optional note. */
export type OfferOpenDoorRequestInput = Parameters<typeof openDoorApi.offerRequest>[1];
