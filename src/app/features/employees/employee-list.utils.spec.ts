import { convertToParamMap } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { DEMO_EMPLOYEES } from '../../core/data/employee.data';
import { filterAndSortEmployees, parseEmployeeListQuery } from './employee-list.utils';

describe('employee list utilities', () => {
  it('falls back to valid defaults for unsupported URL parameters', () => {
    const query = parseEmployeeListQuery(
      convertToParamMap({
        status: 'unknown',
        group: 'unknown',
        sort: 'email',
        page: '-2',
        pageSize: '999',
      }),
    );

    expect(query).toMatchObject({
      status: 'all',
      group: 'all',
      sortKey: 'id',
      page: 1,
      pageSize: 10,
    });
  });

  it('applies search, status, and group together without changing the source order', () => {
    const originalIds = DEMO_EMPLOYEES.map((employee) => employee.id);
    const result = filterAndSortEmployees(DEMO_EMPLOYEES, {
      keyword: 'aditya',
      status: 'Active',
      group: 'Engineering',
      sortKey: 'id',
      sortDirection: 'desc',
    });

    expect(result.length).toBeGreaterThan(0);
    expect(
      result.every(
        (employee) =>
          employee.firstName === 'Aditya' &&
          employee.status === 'Active' &&
          employee.group === 'Engineering',
      ),
    ).toBe(true);
    expect(result.map((employee) => employee.id)).toEqual(
      [...result.map((employee) => employee.id)].sort((a, b) => b - a),
    );
    expect(DEMO_EMPLOYEES.map((employee) => employee.id)).toEqual(originalIds);
  });
});
