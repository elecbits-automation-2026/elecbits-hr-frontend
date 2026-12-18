import type {
  BuddyOption,
  OnboardingDetails,
  OnboardingDocumentKind,
  OnboardingSummary,
  UpdateOnboardingDetailsInput,
} from '@app-types/api.types';
import { api } from '@utils/axiosInstance';

/** Whose record: 'me' (own, profile keys) or an employee id (HR, onboarding-details keys). */
export type OnboardingTarget = 'me' | string;

const base = (target: OnboardingTarget) =>
  `/onboarding-details/${target === 'me' ? 'me' : encodeURIComponent(target)}`;

/** Onboarding records: photo ID, buddy, kit, documents and the onboarded flag. */
export const onboardingDetailsApi = {
  /** HR dashboard: everyone's progress (onboarding-details:view). */
  list: async (): Promise<OnboardingSummary[]> =>
    (await api.get<OnboardingSummary[]>('/onboarding-details')).data,
  get: async (target: OnboardingTarget): Promise<OnboardingDetails> =>
    (await api.get<OnboardingDetails>(base(target))).data,
  update: async (
    target: OnboardingTarget,
    input: UpdateOnboardingDetailsInput,
  ): Promise<OnboardingDetails> => (await api.patch<OnboardingDetails>(base(target), input)).data,
  remove: async (target: OnboardingTarget): Promise<void> => {
    await api.delete(base(target));
  },
  buddyOptions: async (target: OnboardingTarget): Promise<BuddyOption[]> =>
    (await api.get<BuddyOption[]>(`${base(target)}/buddy-options`)).data,
  /** Upload or replace one document: the raw file as the body (like leave certificates). */
  uploadDocument: async (
    target: OnboardingTarget,
    kind: OnboardingDocumentKind,
    file: File,
  ): Promise<OnboardingDetails> =>
    (
      await api.put<OnboardingDetails>(`${base(target)}/documents/${kind}`, file, {
        params: { filename: file.name },
        headers: { 'Content-Type': file.type || 'application/octet-stream' },
      })
    ).data,
  removeDocument: async (
    target: OnboardingTarget,
    kind: OnboardingDocumentKind,
  ): Promise<OnboardingDetails> =>
    (await api.delete<OnboardingDetails>(`${base(target)}/documents/${kind}`)).data,
  /** Open a document in a new tab. */
  openDocument: async (target: OnboardingTarget, kind: OnboardingDocumentKind): Promise<void> => {
    const res = await api.get<Blob>(`${base(target)}/documents/${kind}`, {
      responseType: 'blob',
    });
    const url = URL.createObjectURL(res.data);
    window.open(url, '_blank', 'noopener');
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  },
};
