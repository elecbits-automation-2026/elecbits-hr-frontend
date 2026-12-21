import type * as opsApi from '@services/api/ops.api.service';

export type RequestActionVars = {
  what: 'pick' | 'decline' | 'fulfil';
  note: string;
  fulfil: Parameters<typeof opsApi.fulfilRequest>[1];
};
