import type { AccessSelection } from '@typeDefs/services/api/access.api.service.type';

/** What the role editor sends: the name, who it is for, and what it gives. */
export type RoleBody = AccessSelection & { name: string; description: string | null };
