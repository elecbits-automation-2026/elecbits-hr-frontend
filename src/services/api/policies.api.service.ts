import type {
  CreatePolicyInput,
  MyPolicy,
  Policy,
  PolicyAckResult,
  PolicyTracker,
  UpdatePolicyInput,
} from '@typeDefs/services/api/policies.api.service.type';
import { POLICIES_ENDPOINTS } from '@constants/Common/api/policies.api.constants';
import { getFile } from '@services/api/file.api.service';
import type { DownloadedFile } from '@typeDefs/services/api/file.api.service.type';
import { api } from '@utils/axiosInstance';
/** Policy library: readable by everyone; managing it needs hrbp.policies. */

/** HR: live AND retired policies (hrbp.policies read). */
export const manage = async (): Promise<Policy[]> =>
  (await api.get<Policy[]>(POLICIES_ENDPOINTS.manage)).data;

export const retire = async (id: string): Promise<Policy> =>
  (await api.post<Policy>(POLICIES_ENDPOINTS.retire(id))).data;

export const restore = async (id: string): Promise<Policy> =>
  (await api.post<Policy>(POLICIES_ENDPOINTS.restore(id))).data;

export const mine = async (): Promise<MyPolicy[]> =>
  (await api.get<MyPolicy[]>(POLICIES_ENDPOINTS.mine)).data;

export const acknowledge = async (id: string): Promise<PolicyAckResult> =>
  (await api.post<PolicyAckResult>(POLICIES_ENDPOINTS.ack(id))).data;

export const tracker = async (): Promise<PolicyTracker> =>
  (await api.get<PolicyTracker>(POLICIES_ENDPOINTS.tracker)).data;

export const create = async (input: CreatePolicyInput): Promise<Policy> =>
  (await api.post<Policy>(POLICIES_ENDPOINTS.policies, input)).data;

export const update = async (id: string, input: UpdatePolicyInput): Promise<Policy> =>
  (await api.patch<Policy>(POLICIES_ENDPOINTS.byId(id), input)).data;

/** Fetch the stored PDF (auth header travels with axios) and open it. */
export const documentFile = (id: string): Promise<DownloadedFile> =>
  getFile(POLICIES_ENDPOINTS.document(id), 'policy.pdf');

/** Store/replace the PDF in our DB, clears any external link server-side. */
export const uploadDocument = async (id: string, file: File): Promise<Policy> =>
  (
    await api.put<Policy>(
      POLICIES_ENDPOINTS.documentFilenamePart2(id, encodeURIComponent(file.name)),
      file,
      { headers: { 'Content-Type': file.type || 'application/pdf' } },
    )
  ).data;
