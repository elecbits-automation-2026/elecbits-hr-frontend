/** Wire types for the concerns API (mirrors the backend Zod schemas field for field). */

export type ConcernTrack = 'dispute' | 'complaint' | 'whistleblower';

export type ConcernStatus =
  'open' | 'acknowledged' | 'investigating' | 'decided' | 'resolved' | 'closed' | 'declined';

export type ConcernOutcome =
  'substantiated' | 'partially' | 'not_substantiated' | 'withdrawn' | 'malicious';

export type ConcernQueueName = 'manager' | 'hr' | 'mrc';

export interface ConcernNote {
  id: string;
  kind: 'note' | 'reply' | 'decision' | 'system';
  level: number | null;
  body: string;
  /** Null for the anonymous raiser. */
  authorName: string | null;
  fromRaiser: boolean;
  visibleToRaiser: boolean;
  createdAt: string;
}

export interface Concern {
  id: string;
  code: string;
  track: ConcernTrack;
  category: string;
  title: string;
  detail: string;
  status: ConcernStatus;
  level: number | null;
  anonymous: boolean;
  raisedBy: { id: string; name: string } | null;
  subject: { id: string; name: string } | null;
  relatedCode: string | null;
  dueAckOn: string | null;
  dueResolveOn: string | null;
  extendedTo: string | null;
  escalateBy: string | null;
  ackAt: string | null;
  outcome: ConcernOutcome | null;
  resolution: string | null;
  closedAt: string | null;
  createdAt: string;
  /** What the caller may do next. */
  can: {
    acknowledge: boolean;
    decide: boolean;
    resolve: boolean;
    extend: boolean;
    decline: boolean;
    accept: boolean;
    escalate: boolean;
    note: boolean;
    /** Set the owner / severity (HR-level live cases, handlers only). */
    assign: boolean;
  };
  /** HR-queue triage, handlers only; always null in the raiser's view. */
  owner: { id: string; name: string } | null;
  severity: ConcernSeverity | null;
  /**
   * AI triage suggestion (Admin switch "AI suggestion on new concerns"),
   * HR-queue handlers only; always null in the raiser's view.
   */
  aiSuggestion: {
    category: string | null;
    severity: ConcernSeverity | null;
    summary: string;
    suggestedAt: string;
  } | null;
  /** Who the case may be assigned to; empty unless can.assign. */
  assignable: Array<{ id: string; name: string }>;
  notes: ConcernNote[];
}

export type ConcernSeverity = 'low' | 'medium' | 'high';

export interface CreateConcernInput {
  track: ConcernTrack;
  category: string;
  title: string;
  detail: string;
  subjectEmployeeId?: string;
  relatedCode?: string;
  anonymous?: boolean;
  aboutMyManager?: boolean;
}

export interface CreatedConcern {
  concern: Concern;
  /** Anonymous reports only, shown once, never retrievable again. */
  followUpKey: string | null;
}

export interface ConcernQueueSummary {
  queue: ConcernQueueName;
  label: string;
  open: number;
  overdue: number;
  /** Open cases with no owner / owned by the caller. */
  unassigned: number;
  mine: number;
  bySeverity: Record<ConcernSeverity | 'unset', number>;
  /** Raised → acknowledged, cases raised this quarter; null when none yet. */
  avgDaysToAck: number | null;
  closedThisQuarter: number;
}
