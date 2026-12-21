import type {
  AssetCondition,
  AssetIncidentKind,
} from '@typeDefs/services/api/ops.api.service.type';
import type { Mode } from '@typeDefs/components/Ops/AssetDrawer.component.type';

/** What the drawer's action panel has filled in. */
export type AssetActionValues = {
  employeeId: string;
  zoneId: string;
  dueOn: string;
  condition: AssetCondition;
  toStatus: string;
  status: string;
  giftedTo: string;
  note: string;
  kind: AssetIncidentKind;
};

export type AssetActionVars = { mode: Mode; v: AssetActionValues };
