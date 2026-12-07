import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { Auth } from './core/services/auth.service';

const requireLogin: CanActivateFn = () =>
  inject(Auth).authenticated() ? true : inject(Router).createUrlTree(['/login']);

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'admin/employees' },
  {
    path: 'login',
    loadComponent: () => import('./features/login/login').then((module) => module.Login),
  },
  {
    path: 'admin',
    loadComponent: () =>
      import('./shared/admin-shell/admin-shell').then((module) => module.AdminShell),
    canActivate: [requireLogin],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'employees' },
      {
        path: 'employees/add',
        loadComponent: () =>
          import('./features/employee-form/employee-form').then((module) => module.EmployeeForm),
      },
      {
        path: 'employees/:id/edit',
        loadComponent: () =>
          import('./features/employee-form/employee-form').then((module) => module.EmployeeForm),
      },
      {
        path: 'employees/:id',
        loadComponent: () =>
          import('./features/employee-form/employee-form').then((module) => module.EmployeeForm),
        data: { mode: 'detail' },
      },
      {
        path: 'employees',
        loadComponent: () =>
          import('./features/employees/employees').then((module) => module.Employees),
      },
    ],
  },
  { path: '**', redirectTo: 'admin/employees' },
];
