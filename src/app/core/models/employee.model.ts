export type EmployeeStatus = 'Active' | 'Inactive';

export type EmployeeSortKey = 'id' | 'firstName' | 'group' | 'basicSalary' | 'birthDate';

export interface Employee {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  birthDate: Date;
  basicSalary: number;
  status: EmployeeStatus;
  group: string;
  description: string;
}
