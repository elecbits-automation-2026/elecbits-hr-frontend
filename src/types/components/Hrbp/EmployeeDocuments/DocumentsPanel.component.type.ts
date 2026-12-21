import type { Me } from '@typeDefs/services/api/me.api.service.type';

/** The person a documents view is fixed to (People), when it is not everyone's. */
export type DocumentOwner = { id: string; name: string };

export type DocumentsPanelProps = {
  me: Me;
  employee?: DocumentOwner;
};
