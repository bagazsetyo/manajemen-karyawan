import { ParamMap } from '@angular/router';
import { DEFAULT_PAGE_SIZE, GROUPS, PAGE_SIZE_OPTIONS } from '../../core/data/employee-options';
import { Employee, EmployeeSortKey, EmployeeStatus } from '../../core/models/employee.model';

export interface EmployeeListQuery {
  keyword: string;
  status: EmployeeStatus | 'all';
  group: string;
  sortKey: EmployeeSortKey;
  sortDirection: 'asc' | 'desc';
  page: number;
  pageSize: number;
}

const SORT_KEYS: readonly EmployeeSortKey[] = [
  'id',
  'firstName',
  'group',
  'basicSalary',
  'birthDate',
];

export function parseEmployeeListQuery(params: ParamMap): EmployeeListQuery {
  const status = params.get('status');
  const group = params.get('group');
  const sort = params.get('sort');
  const page = Number(params.get('page'));
  const pageSize = Number(params.get('pageSize'));

  return {
    keyword: params.get('search') ?? '',
    status: status === 'Active' || status === 'Inactive' ? status : 'all',
    group: group && GROUPS.some((option) => option === group) ? group : 'all',
    sortKey: SORT_KEYS.find((key) => key === sort) ?? 'id',
    sortDirection: params.get('direction') === 'desc' ? 'desc' : 'asc',
    page: Number.isInteger(page) && page > 0 ? page : 1,
    pageSize: PAGE_SIZE_OPTIONS.find((size) => size === pageSize) ?? DEFAULT_PAGE_SIZE,
  };
}

export function filterAndSortEmployees(
  rows: readonly Employee[],
  query: Pick<EmployeeListQuery, 'keyword' | 'status' | 'group' | 'sortKey' | 'sortDirection'>,
): Employee[] {
  const keyword = query.keyword.trim().toLowerCase();
  const direction = query.sortDirection === 'asc' ? 1 : -1;

  return rows
    .filter((employee) => {
      const searchable =
        `${employee.username} ${employee.firstName} ${employee.lastName} ${employee.email}`.toLowerCase();

      return (
        (!keyword || searchable.includes(keyword)) &&
        (query.status === 'all' || employee.status === query.status) &&
        (query.group === 'all' || employee.group === query.group)
      );
    })
    .sort((a, b) => {
      const left = a[query.sortKey];
      const right = b[query.sortKey];

      if (left instanceof Date && right instanceof Date) {
        return (left.getTime() - right.getTime()) * direction;
      }

      if (typeof left === 'number' && typeof right === 'number') {
        return (left - right) * direction;
      }

      return String(left).localeCompare(String(right), 'id') * direction;
    });
}
