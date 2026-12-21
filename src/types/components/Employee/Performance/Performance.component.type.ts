import type { Dispatch, SetStateAction } from 'react';

import type {
  CreateGoalInput,
  Goal,
  LateWorkUpdate,
  MyGoals,
  MyWorkUpdates,
  TeamGoalsRow,
  TeamUpdatesRow,
  WorkUpdate,
} from '@typeDefs/services/api/performance.api.service.type';

/** Just enough of a person to name them and act on them. */
export type PersonRef = { id: string; name: string };

export type TeamUpdatesGridProps = {
  rows: TeamUpdatesRow[];
  onPerson: (p: PersonRef) => void;
  onDay: (p: PersonRef, u: WorkUpdate) => void;
};

export type GoalProgressRowProps = {
  goal: Goal;
  today: string;
  onCommit: (id: string, value: number) => Promise<unknown>;
};

export type MyGoalsCardProps = {
  goals: MyGoals;
  today: string;
  selfGoverned: boolean;
  onAddMine: () => void;
  onCommit: (id: string, value: number) => Promise<unknown>;
  progressError: Error | null;
};

export type DailyUpdateCardProps = {
  goals: Goal[];
  updates: MyWorkUpdates | undefined;
  today: string;
  draft: string;
  onDraft: (text: string) => void;
  tagged: string[];
  onTags: (ids: string[]) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  submitError: Error | null;
  onFillLate: (date: string) => void;
};

export type LateQueueCardProps = { items: LateWorkUpdate[] };

export type TeamGoalsTableProps = {
  rows: TeamGoalsRow[];
  onPeek: (p: PersonRef) => void;
  onManage: (p: PersonRef) => void;
  onAddGoal: (employee: TeamGoalsRow['employee']) => void;
};

export type TeamUpdatesCardProps = {
  rows: TeamUpdatesRow[];
  onPeek: (p: PersonRef) => void;
  onDay: (person: PersonRef, update: WorkUpdate) => void;
  onReact: (person: PersonRef, date: string) => void;
};

export type UpdateDayModalProps = {
  person: PersonRef;
  update: WorkUpdate;
  onClose: () => void;
  onReact: () => void;
};

export type UpdatesPeekModalProps = {
  person: PersonRef;
  onClose: () => void;
  onReact: (date: string) => void;
};

export type GoalDraft = Omit<CreateGoalInput, 'employeeId'>;

export type AddGoalModalProps = {
  person: TeamGoalsRow['employee'];
  isMe: boolean;
  myWeightTotal: number;
  draft: GoalDraft;
  setDraft: Dispatch<SetStateAction<GoalDraft>>;
  onClose: () => void;
  onCancel: () => void;
  onCreated: () => void;
};

export type LateUpdateModalProps = {
  date: string;
  goals: Goal[];
  selfGoverned: boolean;
  onClose: () => void;
};

export type ManageGoalsModalProps = { person: PersonRef; onClose: () => void };

export type ManageGoalRowProps = { goal: Goal; personId: string };
