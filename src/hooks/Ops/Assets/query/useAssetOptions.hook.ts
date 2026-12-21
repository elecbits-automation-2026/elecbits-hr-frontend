import { useQuery } from '@tanstack/react-query';

import * as opsApi from '@services/api/ops.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Categories, zones and people the asset and stock forms pick from. */
export const useAssetOptions = () => {
  const q = useQuery({ queryKey: queryKeys.opsOptions(), queryFn: opsApi.options });
  return { assetOptions: q.data };
};
