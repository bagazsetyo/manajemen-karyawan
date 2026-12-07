import { EmployeeStatus } from '../models/employee.model';

export const GROUPS = [
  'Engineering',
  'Product',
  'Operations',
  'People',
  'Finance',
  'Marketing',
  'Sales',
  'Support',
  'Legal',
  'Design',
] as const;

export const EMPLOYEE_STATUSES: ReadonlyArray<{ value: EmployeeStatus; label: string }> = [
  { value: 'Active', label: 'Aktif' },
  { value: 'Inactive', label: 'Nonaktif' },
];

export const PAGE_SIZE_OPTIONS = [10, 20, 25, 50] as const;
export const DEFAULT_PAGE_SIZE = PAGE_SIZE_OPTIONS[0];
export const SEARCH_DEBOUNCE_MS = 300;
