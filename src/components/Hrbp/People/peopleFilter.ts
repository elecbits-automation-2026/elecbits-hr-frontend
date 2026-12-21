import type { Employee } from '@typeDefs/services/api/employees.api.service.type';
import type { PeopleFilter } from '@typeDefs/components/Hrbp/People/peopleFilter.type';

export const EMPTY_FILTER: PeopleFilter = { search: '', department: '', role: '' };

export const NONE = '-';
export const deptOf = (e: Employee) => e.departmentName ?? NONE;
export const roleOf = (e: Employee) => e.designationName?.trim() || NONE;

/** The roster narrowed by the bar below, search covers name, email, code, role and department. */
export const applyPeopleFilter = (list: Employee[], f: PeopleFilter): Employee[] => {
  const q = f.search.trim().toLowerCase();
  return list.filter(
    (e) =>
      (!f.department || deptOf(e) === f.department) &&
      (!f.role || roleOf(e) === f.role) &&
      (!q ||
        [e.name, e.email, e.employeeCode, e.designationName ?? '', e.departmentName ?? '']
          .join(' ')
          .toLowerCase()
          .includes(q)),
  );
};
