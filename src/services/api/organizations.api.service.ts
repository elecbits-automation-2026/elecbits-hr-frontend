import type {
  DirectoryEmployeeDetail,
  DirectoryPage,
  OrganizationTree,
  OrganizationTreeView,
} from '@typeDefs/services/api/organizations.api.service.type';
import { ORGANIZATIONS_ENDPOINTS } from '@constants/Employee/api/organizations.api.constants';
import { api } from '@utils/axiosInstance';
/**
 * The employee directory and the organization tree, open to every employee. Every call
 * names the organization (`me.organizationId`); the backend serves only the caller's own.
 */

export const listEmployees = async (
  organizationId: string,
  params: { q?: string; departmentId?: string; page: number; pageSize: number },
): Promise<DirectoryPage> =>
  (await api.get<DirectoryPage>(ORGANIZATIONS_ENDPOINTS.employees(organizationId), { params }))
    .data;

export const getEmployee = async (
  organizationId: string,
  employeeId: string,
): Promise<DirectoryEmployeeDetail> =>
  (
    await api.get<DirectoryEmployeeDetail>(
      ORGANIZATIONS_ENDPOINTS.employeesItem(organizationId, employeeId),
    )
  ).data;

export const getTree = async (
  organizationId: string,
  view: OrganizationTreeView,
): Promise<OrganizationTree> =>
  (
    await api.get<OrganizationTree>(ORGANIZATIONS_ENDPOINTS.tree(organizationId), {
      params: { view },
    })
  ).data;
