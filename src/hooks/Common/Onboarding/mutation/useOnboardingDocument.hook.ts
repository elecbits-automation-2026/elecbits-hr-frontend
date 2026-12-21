import { useMutation } from '@tanstack/react-query';

import { useStoreOnboardingDetails } from '@hooks/Common/Onboarding/useStoreOnboardingDetails.hook';
import * as onboardingDetailsApi from '@services/api/onboardingDetails.api.service';
import type {
  OnboardingDocumentKind,
  OnboardingTarget,
} from '@typeDefs/services/api/onboardingDetails.api.service.type';
import { openFile } from '@utils/download';

/** Upload, remove or open one onboarding document; a change refreshes the details. */
export const useOnboardingDocument = (target: OnboardingTarget, kind: OnboardingDocumentKind) => {
  const store = useStoreOnboardingDetails(target);
  const upload = useMutation({
    mutationFn: (f: File) => onboardingDetailsApi.uploadDocument(target, kind, f),
    onSuccess: store,
  });
  const remove = useMutation({
    mutationFn: () => onboardingDetailsApi.removeDocument(target, kind),
    onSuccess: store,
  });
  const open = useMutation({
    mutationFn: () => onboardingDetailsApi.documentFile(target, kind).then(openFile),
  });
  return {
    uploadDocument: upload.mutate,
    isUploadingDocument: upload.isPending,
    uploadDocumentError: upload.error,
    removeDocument: remove.mutate,
    isRemovingDocument: remove.isPending,
    removeDocumentError: remove.error,
    openDocument: open.mutate,
    isOpeningDocument: open.isPending,
    openDocumentError: open.error,
  };
};
