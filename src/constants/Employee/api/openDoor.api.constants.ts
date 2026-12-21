/** openDoor endpoints, relative to API_BASE_URL (`/api/v1`). */
export const OPEN_DOOR_ENDPOINTS = {
  slots: '/open-door/slots',
  me: '/open-door/me',
  slotsItem: (id: string | number) => `/open-door/slots/${id}`,
  slotsCancel: (id: string | number) => `/open-door/slots/${id}/cancel`,
  slotsBook: (id: string | number) => `/open-door/slots/${id}/book`,
  bookingsCancel: (id: string | number) => `/open-door/bookings/${id}/cancel`,
  bookingsMark: (id: string | number) => `/open-door/bookings/${id}/mark`,
  hosts: '/open-door/hosts',
  requests: '/open-door/requests',
  requestsOffer: (id: string | number) => `/open-door/requests/${id}/offer`,
  requestsDecline: (id: string | number) => `/open-door/requests/${id}/decline`,
  requestsCancel: (id: string | number) => `/open-door/requests/${id}/cancel`,
} as const;
