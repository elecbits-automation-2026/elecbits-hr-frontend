import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as jobsApi from '@services/api/jobs.api.service';

/** The scheduler switch, every job and the latest runs. */
export const useBackgroundJobs = () => {
  const q = useQuery({ queryKey: queryKeys.adminJobs(), queryFn: jobsApi.overview });
  return { backgroundJobs: q.data, backgroundJobsError: q.error };
};
