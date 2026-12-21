import type { Department, UnitKind } from '@typeDefs/services/api/departments.api.service.type';

/** What the unit form sends: a new unit when `unit` is null, else the edited one. */
export type SaveUnitInput = {
  unit: Department | null;
  name: string;
  kind: UnitKind;
  parentId: string;
};
