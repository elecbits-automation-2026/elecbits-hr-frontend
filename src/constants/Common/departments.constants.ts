import type { UnitKind } from '@typeDefs/services/api/departments.api.service.type';

/** How each kind of org unit is named on screen. */
export const KIND_LABEL: Record<UnitKind, string> = {
  division: 'Division',
  department: 'Department',
  chapter: 'Chapter',
};
