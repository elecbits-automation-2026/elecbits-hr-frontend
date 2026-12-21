/** Wire types for the career API (mirrors the backend Zod schemas field for field). */

export interface CareerTrack {
  id: string;
  employeeId: string;
  note: string | null;
  openedByName: string | null;
  status: 'open' | 'met' | 'closed';
  closeReason: string | null;
  closedAt: string | null;
  createdAt: string;
}

export interface CareerTrackNote {
  id: string;
  body: string;
  authorName: string | null;
  createdAt: string;
}

export interface MyCareer {
  /** Derived from the record, nothing on this card can be typed into. */
  evidence: {
    punchedDays30: number;
    /** Working days with a work update, 30 days ending yesterday. */
    updateDays30: { withUpdate: number; workingDays: number };
    recognitions: number;
    appreciationNotes: number;
    /** This quarter's weighted goal attainment; null with no goals. */
    quarter: { name: string; attainment: number | null };
  };
  track: CareerTrack | null;
  /** Notes on the open track, oldest first. */
  notes: CareerTrackNote[];
  /** Whether the employee may ask for the conversation themselves, and why not. */
  selfRequest: {
    allowed: boolean;
    blockers: string[];
    lastQuarter: { name: string; attainment: number | null };
  };
}

/** One person's career for their RM or HR. */
export interface PersonCareer {
  track: CareerTrack | null;
  notes: CareerTrackNote[];
}

export interface TeamCareerRow {
  employee: { id: string; name: string; employeeCode: string };
  recognitions: number;
  lastRecognizedAt: string | null;
  track: CareerTrack | null;
}

export interface OpenCareerTrackInput {
  employeeId: string;
  note?: string;
}
