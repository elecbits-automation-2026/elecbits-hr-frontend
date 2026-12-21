import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as leavesApi from '@services/api/leaves.api.service';
import { openFile } from '@utils/download';

/** Upload (or replace) and open the medical certificate on one sick leave. */
export const useLeaveCertificate = (leaveId: string) => {
  const queryClient = useQueryClient();
  const upload = useMutation({
    mutationFn: (f: File) => leavesApi.uploadCertificate(leaveId, f),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.myLeaves() }),
  });
  const open = useMutation({
    mutationFn: () => leavesApi.certificateFile(leaveId).then(openFile),
  });
  return {
    uploadCertificate: upload.mutate,
    isUploadingCertificate: upload.isPending,
    uploadCertificateError: upload.error,
    openCertificate: open.mutate,
    openCertificateError: open.error,
  };
};
