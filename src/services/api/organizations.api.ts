import type {
  DirectoryEmployeeDetail,
  DirectoryPage,
  OrganizationTree,
  OrganizationTreeView,
} from '@app-types/api.types';
import { api } from '@utils/axiosInstance';

/**
 * The employee directory and the organization tree, open to every employee. Every call
 * names the organization (`me.organizationId`); the backend serves only the caller's own.
 */
export const organizationsApi = {
  listEmployees: async (
    organizationId: string,
    params: { q?: string; departmentId?: string; page: number; pageSize: number },
  ): Promise<DirectoryPage> =>
    (await api.get<DirectoryPage>(`/organizations/${organizationId}/employees`, { params })).data,
  getEmployee: async (
    organizationId: string,
    employeeId: string,
  ): Promise<DirectoryEmployeeDetail> =>
    (
      await api.get<DirectoryEmployeeDetail>(
        `/organizations/${organizationId}/employees/${employeeId}`,
      )
    ).data,
  getTree: async (organizationId: string, view: OrganizationTreeView): Promise<OrganizationTree> =>
    (
      await api.get<OrganizationTree>(`/organizations/${organizationId}/tree`, {
        params: { view },
      })
    ).data,
};
