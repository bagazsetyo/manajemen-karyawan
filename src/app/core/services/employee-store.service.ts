import { Injectable, signal } from '@angular/core';
import { DEMO_EMPLOYEES } from '../data/employee.data';
import { DEFAULT_PAGE_SIZE } from '../data/employee-options';
import { Employee, EmployeeSortKey, EmployeeStatus } from '../models/employee.model';

const STORAGE_KEY = 'manajemen-karyawan-employees';

function parseEmployees(raw: string | null): Employee[] | null {
  if (!raw) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(raw);

    if (!Array.isArray(parsed)) {
      return null;
    }

    return parsed.flatMap((value: unknown): Employee[] => {
      if (!value || typeof value !== 'object') {
        return [];
      }

      const item = value as Record<string, unknown>;
      const birthDate = new Date(String(item['birthDate']));

      if (
        typeof item['id'] !== 'number' ||
        !Number.isInteger(item['id']) ||
        typeof item['username'] !== 'string' ||
        typeof item['firstName'] !== 'string' ||
        typeof item['lastName'] !== 'string' ||
        typeof item['email'] !== 'string' ||
        typeof item['basicSalary'] !== 'number' ||
        !Number.isFinite(item['basicSalary']) ||
        (item['status'] !== 'Active' && item['status'] !== 'Inactive') ||
        typeof item['group'] !== 'string' ||
        Number.isNaN(birthDate.getTime())
      ) {
        return [];
      }

      const description = item['description'];

      return [
        {
          id: item['id'],
          username: item['username'],
          firstName: item['firstName'],
          lastName: item['lastName'],
          email: item['email'],
          birthDate,
          basicSalary: item['basicSalary'],
          status: item['status'],
          group: item['group'],
          description:
            typeof description === 'string' && !/^\d{4}-\d{2}-\d{2}T/.test(description)
              ? description
              : `Bertugas di tim ${item['group']} dan mendukung operasional sehari-hari.`,
        },
      ];
    });
  } catch {
    return null;
  }
}

function initialEmployees(): Employee[] {
  const saved = parseEmployees(localStorage.getItem(STORAGE_KEY));
  return saved ?? DEMO_EMPLOYEES;
}

@Injectable({ providedIn: 'root' })
export class EmployeeStore {
  readonly employees = signal<Employee[]>(initialEmployees());
  readonly keyword = signal('');
  readonly status = signal<EmployeeStatus | 'all'>('all');
  readonly group = signal('all');
  readonly sortKey = signal<EmployeeSortKey>('id');
  readonly sortDirection = signal<'asc' | 'desc'>('asc');
  readonly page = signal(1);
  readonly pageSize = signal<number>(DEFAULT_PAGE_SIZE);

  private save(rows: Employee[]): void {
    this.employees.set(rows);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rows));
  }

  add(data: Omit<Employee, 'id'>): Employee {
    const id = Math.max(0, ...this.employees().map((employee) => employee.id)) + 1;
    const employee = { ...data, id };
    this.save([...this.employees(), employee]);
    return employee;
  }

  update(id: number, data: Omit<Employee, 'id'>): boolean {
    if (!this.getById(id)) {
      return false;
    }

    this.save(
      this.employees().map((employee) => (employee.id === id ? { ...data, id } : employee)),
    );
    return true;
  }

  remove(id: number): boolean {
    if (!this.getById(id)) {
      return false;
    }

    this.save(this.employees().filter((employee) => employee.id !== id));
    return true;
  }

  getById(id: number): Employee | undefined {
    return this.employees().find((employee) => employee.id === id);
  }

  sort(key: EmployeeSortKey): void {
    if (this.sortKey() === key) {
      this.sortDirection.update((direction) => (direction === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sortKey.set(key);
      this.sortDirection.set('asc');
    }

    this.page.set(1);
  }
}
