import type {
  PrivacyStatus,
  RetentionPreview,
} from '@typeDefs/services/api/privacy.api.service.type';
import { PRIVACY_ENDPOINTS } from '@constants/Common/api/privacy.api.constants';
import { api } from '@utils/axiosInstance';
/** Privacy (DPDP Act 2023): notice acceptance, retention preview. */

export const status = async (): Promise<PrivacyStatus> =>
  (await api.get<PrivacyStatus>(PRIVACY_ENDPOINTS.privacy)).data;

export const accept = async (version: string): Promise<PrivacyStatus> =>
  (await api.post<PrivacyStatus>(PRIVACY_ENDPOINTS.privacyAccept, { version })).data;

export const retention = async (): Promise<RetentionPreview> =>
  (await api.get<RetentionPreview>(PRIVACY_ENDPOINTS.privacyRetention)).data;
