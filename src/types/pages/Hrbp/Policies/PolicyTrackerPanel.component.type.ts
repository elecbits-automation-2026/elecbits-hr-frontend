import type { PolicyTracker } from '@typeDefs/services/api/policies.api.service.type';

export type PolicyTrackerPanelProps = {
  tracker: PolicyTracker;
  /** '' = all departments. */
  department: string;
  onDepartment: (department: string) => void;
  missingOnly: boolean;
  onMissingOnly: (missingOnly: boolean) => void;
};
