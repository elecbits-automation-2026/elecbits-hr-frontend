import type {
  Recognition,
  RecognitionAward,
  RecognitionBoard,
} from '@typeDefs/services/api/recognitions.api.service.type';

export type RecognitionTab = 'board' | 'mine' | 'sent' | 'approvals' | 'usage';

/** A click handler when the viewer may open this person's sheet, else undefined. */
export type SheetOpener = (id: string) => (() => void) | undefined;

export type NominateModalProps = { onClose: () => void };

export type CitationCardProps = {
  r: Recognition;
  showStatus?: boolean;
  /** Set only when the viewer may open this person's sheet (their RM, or HR). */
  onName?: () => void;
};

export type BoardTabProps = { board: RecognitionBoard; openerFor: SheetOpener };

export type MyAwardsTabProps = {
  awards: Recognition[] | undefined;
  isLoading: boolean;
  catalog: RecognitionAward[] | undefined;
};

export type ApprovalsTabProps = {
  pending: Recognition[] | undefined;
  isLoading: boolean;
  error: unknown;
  isDeciding: boolean;
  openerFor: SheetOpener;
  onApprove: (r: Recognition) => void;
  onDecline: (r: Recognition) => void;
};

export type DeclineModalProps = {
  nomination: Recognition;
  reason: string;
  onReasonChange: (reason: string) => void;
  isDeciding: boolean;
  onBack: () => void;
  onDecline: (reason: string) => void;
};
