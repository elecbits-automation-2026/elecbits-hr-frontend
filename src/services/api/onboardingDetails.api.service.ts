import type {
  BuddyOption,
  OnboardingDetails,
  OnboardingDocumentKind,
  OnboardingSummary,
  UpdateOnboardingDetailsInput,
  OnboardingTarget,
} from '@typeDefs/services/api/onboardingDetails.api.service.type';
import { ONBOARDING_DETAILS_ENDPOINTS } from '@constants/Common/api/onboardingDetails.api.constants';
import { getFile } from '@services/api/file.api.service';
import type { DownloadedFile } from '@typeDefs/services/api/file.api.service.type';
import { api } from '@utils/axiosInstance';

const base = (target: OnboardingTarget) => ONBOARDING_DETAILS_ENDPOINTS.record(target);
/** Onboarding records: photo ID, buddy, kit, documents and the onboarded flag. */

/** HR dashboard: everyone's progress (onboarding-details:view). */
export const list = async (): Promise<OnboardingSummary[]> =>
  (await api.get<OnboardingSummary[]>(ONBOARDING_DETAILS_ENDPOINTS.onboardingDetails)).data;

export const get = async (target: OnboardingTarget): Promise<OnboardingDetails> =>
  (await api.get<OnboardingDetails>(base(target))).data;

export const update = async (
  target: OnboardingTarget,
  input: UpdateOnboardingDetailsInput,
): Promise<OnboardingDetails> => (await api.patch<OnboardingDetails>(base(target), input)).data;

export const remove = async (target: OnboardingTarget): Promise<void> => {
  await api.delete(base(target));
};

export const buddyOptions = async (target: OnboardingTarget): Promise<BuddyOption[]> =>
  (await api.get<BuddyOption[]>(`${base(target)}/buddy-options`)).data;

/** Upload or replace one document: the raw file as the body (like leave certificates). */
export const uploadDocument = async (
  target: OnboardingTarget,
  kind: OnboardingDocumentKind,
  file: File,
): Promise<OnboardingDetails> =>
  (
    await api.put<OnboardingDetails>(`${base(target)}/documents/${kind}`, file, {
      params: { filename: file.name },
      headers: { 'Content-Type': file.type || 'application/octet-stream' },
    })
  ).data;

export const removeDocument = async (
  target: OnboardingTarget,
  kind: OnboardingDocumentKind,
): Promise<OnboardingDetails> =>
  (await api.delete<OnboardingDetails>(`${base(target)}/documents/${kind}`)).data;

/** Open a document in a new tab. */
export const documentFile = (
  target: OnboardingTarget,
  kind: OnboardingDocumentKind,
): Promise<DownloadedFile> => getFile(`${base(target)}/documents/${kind}`, kind);
