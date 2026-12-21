/** Wire types for the privacy API (mirrors the backend Zod schemas field for field). */

/** GET /me/privacy, the current notice and whether the caller still has to accept it. */
export interface PrivacyStatus {
  version: string;
  text: string;
  acceptedVersion: string | null;
  acceptedAt: string | null;
  required: boolean;
}

/** GET /admin/privacy/retention, what the purge job would remove today. */
export interface RetentionPreview {
  purgeEnabled: boolean;
  periods: { gpsMonths: number; medicalCertificateMonths: number; exEmployeeYears: number };
  cutoffs: { gps: string; medical: string; exEmployee: string };
  wouldRemove: {
    punchLocations: number;
    medicalCertificates: number;
    exEmployeeContactRecords: number;
  };
}
