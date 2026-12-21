import type { AccessSelection } from '@typeDefs/services/api/access.api.service.type';

/** Nothing picked: no groups, no single permissions. */
export const EMPTY_SELECTION: AccessSelection = { groupIds: [], permissionIds: [] };
