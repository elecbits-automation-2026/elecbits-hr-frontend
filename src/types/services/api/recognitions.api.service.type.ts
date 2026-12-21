/** Wire types for the recognitions API (mirrors the backend Zod schemas field for field). */

/** An award-catalog key, HR edits the catalog in settings and can add types. */
export type AwardType = string;

export type RecognitionStatus = 'pending' | 'approved' | 'declined';

export interface Recognition {
  id: string;
  /** This row's recipient; a team award lists everyone in `recipients`. */
  employee: { id: string; name: string };
  recipients: Array<{ id: string; name: string }>;
  groupId: string | null;
  type: AwardType;
  /** Catalog name at nomination (a snapshot). */
  awardName: string;
  citation: string;
  valueInr: number;
  nominatedBy: { id: string; name: string };
  status: RecognitionStatus;
  cycle: string | null;
  decisionReason: string | null;
  decidedAt: string | null;
  createdAt: string;
}

export interface RecognitionBoard {
  ranking: Array<{
    employee: { id: string; name: string };
    count: number;
    totalInr: number;
    byType: Record<AwardType, number>;
  }>;
  recent: Recognition[];
  /** Award key -> display name, for per-type badges. */
  typeNames: Record<AwardType, string>;
  /** Last six months by approval month (IST), oldest first; a team award is one award. */
  usage: Array<{
    month: string;
    awards: number;
    people: number;
    valueInr: number;
    byType: Partial<Record<AwardType, number>>;
  }>;
}

/** One award type nominators can pick. */
export interface RecognitionAward {
  key: AwardType;
  name: string;
  cadence: 'any' | 'monthly' | 'quarterly';
  valueInr: number;
  /** May name several people; the value is split equally. */
  team: boolean;
}

export interface CreateRecognitionInput {
  employeeIds: string[];
  type: AwardType;
  citation: string;
}

export interface DecideRecognitionInput {
  decision: 'approve' | 'decline';
  reason?: string;
}
