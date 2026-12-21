import type { ReactNode } from 'react';

import type { ClearanceKind, Exit } from '@typeDefs/services/api/exits.api.service.type';

export type ExitCardProps = {
  exit: Exit;
  onChanged: (e?: Exit) => void;
  showPerson?: boolean;
};

export type ExitFactProps = { label: string; value: ReactNode };

export type ExitSectionProps = { title: string; children: ReactNode };

export type ExitClearanceRowProps = {
  exit: Exit;
  kind: ClearanceKind;
  onChanged: (e: Exit) => void;
};

export type ExitAcceptFormProps = { exit: Exit; onChanged: (e: Exit) => void };

export type ExitFnfBlockProps = { exit: Exit; onChanged: () => void };
