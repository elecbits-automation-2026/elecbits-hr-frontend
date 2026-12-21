import type { Department } from '@typeDefs/services/api/departments.api.service.type';

/** Units a person can be assigned to, never a chapter. */
export const homeUnits = (list: Department[] | undefined): Department[] =>
  (list ?? []).filter((d) => d.kind !== 'chapter');
