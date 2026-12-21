import type { AssetDetail } from '@typeDefs/services/api/ops.api.service.type';
import {
  ASSET_STATUS_CLASS,
  ASSET_STATUS_LABELS,
  chipClass,
} from '@constants/Common/ops.constants';

export const StatusChip = ({ status }: { status: AssetDetail['status'] }) => (
  <span className={`${chipClass} ${ASSET_STATUS_CLASS[status]}`}>
    {ASSET_STATUS_LABELS[status]}
  </span>
);

export default StatusChip;
