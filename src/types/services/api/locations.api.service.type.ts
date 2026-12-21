/** Wire types for the locations API (mirrors the backend Zod schemas field for field). */

/**
 * A company location (office, warehouse): its address plus its punch zone. A punch
 * inside any location's radius is a clean office punch. HR manages them (location:*).
 */
export interface Location {
  id: string;
  name: string;
  address: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  pincode: string | null;
  lat: number;
  lng: number;
  radiusM: number;
  /** Working hours; null = company default. */
  workStart: string | null;
  workEnd: string | null;
  /** Active employees based here. */
  people: number;
  createdAt: string;
  updatedAt: string;
}

/** POST /locations body; PATCH takes any subset (hours always as a pair). */
export interface LocationInput {
  name: string;
  address?: string | null;
  city: string;
  state: string;
  country: string;
  pincode: string;
  lat: number;
  lng: number;
  radiusM?: number;
  workStart?: string | null;
  workEnd?: string | null;
}
