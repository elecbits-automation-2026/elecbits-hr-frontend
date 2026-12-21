import type { AssetSetup } from '@typeDefs/services/api/ops.api.service.type';

export type Category = AssetSetup['categories'][number];

export type Draft = {
  name: string;
  codePrefix: string;
  kind: 'equipment' | 'lab';
  requiresGatePass: boolean;
};
