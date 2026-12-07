import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { NzPaginationModule } from 'ng-zorro-antd/pagination';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzTableModule } from 'ng-zorro-antd/table';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import {
  EMPLOYEE_STATUSES,
  GROUPS,
  PAGE_SIZE_OPTIONS,
  SEARCH_DEBOUNCE_MS,
} from '../../core/data/employee-options';
import { Employee, EmployeeSortKey, EmployeeStatus } from '../../core/models/employee.model';
import { EmployeeStore } from '../../core/services/employee-store.service';
import { filterAndSortEmployees, parseEmployeeListQuery } from './employee-list.utils';

@Component({
  imports: [
    CurrencyPipe,
    DatePipe,
    FormsModule,
    RouterLink,
    NzButtonModule,
    NzInputModule,
    NzModalModule,
    NzPaginationModule,
    NzSelectModule,
    NzTableModule,
  ],
  selector: 'app-employees',
  styleUrl: './employees.less',
  templateUrl: './employees.html',
})
export class Employees {
  readonly store = inject(EmployeeStore);
  readonly groups = GROUPS;
  readonly statuses = EMPLOYEE_STATUSES;
  readonly pageSizeOptions = PAGE_SIZE_OPTIONS;
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly notification = inject(NzNotificationService);
  private readonly modal = inject(NzModalService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchChanges = new Subject<string>();

  readonly searchText = signal(this.store.keyword());
  readonly filtered = computed(() =>
    filterAndSortEmployees(this.store.employees(), {
      keyword: this.store.keyword(),
      status: this.store.status(),
      group: this.store.group(),
      sortKey: this.store.sortKey(),
      sortDirection: this.store.sortDirection(),
    }),
  );
  readonly paged = computed(() => {
    const start = (this.store.page() - 1) * this.store.pageSize();
    return this.filtered().slice(start, start + this.store.pageSize());
  });

  constructor() {
    this.searchChanges
      .pipe(
        debounceTime(SEARCH_DEBOUNCE_MS),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((keyword) => {
        this.store.keyword.set(keyword);
        this.store.page.set(1);
        this.updateQueryParams();
      });

    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const query = parseEmployeeListQuery(params);
      this.store.keyword.set(query.keyword);
      this.searchText.set(query.keyword);
      this.store.status.set(query.status);
      this.store.group.set(query.group);
      this.store.sortKey.set(query.sortKey);
      this.store.sortDirection.set(query.sortDirection);
      this.store.pageSize.set(query.pageSize);

      const lastPage = Math.max(1, Math.ceil(this.filtered().length / this.store.pageSize()));
      this.store.page.set(Math.min(query.page, lastPage));
    });
  }

  private updateQueryParams(): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        search: this.store.keyword(),
        status: this.store.status(),
        group: this.store.group(),
        sort: this.store.sortKey(),
        direction: this.store.sortDirection(),
        page: this.store.page(),
        pageSize: this.store.pageSize(),
      },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  setKeyword(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchText.set(value);
    this.searchChanges.next(value);
  }

  setStatus(value: EmployeeStatus | 'all'): void {
    this.store.status.set(value);
    this.store.page.set(1);
    this.updateQueryParams();
  }

  setGroup(value: string): void {
    this.store.group.set(value);
    this.store.page.set(1);
    this.updateQueryParams();
  }

  setPageSize(value: number): void {
    this.store.pageSize.set(value);
    this.store.page.set(1);
    this.updateQueryParams();
  }

  setPage(page: number): void {
    this.store.page.set(page);
    this.updateQueryParams();
  }

  sort(key: EmployeeSortKey): void {
    this.store.sort(key);
    this.updateQueryParams();
  }

  sortIndicator(key: EmployeeSortKey): string {
    if (this.store.sortKey() !== key) {
      return '↕';
    }

    return this.store.sortDirection() === 'asc' ? '↑' : '↓';
  }

  edit(employee: Employee): void {
    this.notification.warning('Edit karyawan', '', { nzPlacement: 'topRight' });

    void this.router.navigate(['/admin/employees', employee.id, 'edit'], {
      queryParamsHandling: 'preserve',
    });
  }

  confirmDelete(employee: Employee): void {
    this.modal.confirm({
      nzTitle: 'Hapus karyawan?',
      nzContent: `Data ${employee.firstName} ${employee.lastName} akan dihapus. Tindakan ini tidak dapat dibatalkan.`,
      nzCentered: true,
      nzWidth: 420,
      nzClassName: 'employee-delete-modal',
      nzOkText: 'Hapus',
      nzOkDanger: true,
      nzCancelText: 'Batal',
      nzOnOk: () => this.delete(employee),
    });
  }

  delete(employee: Employee): void {
    if (!this.store.remove(employee.id)) {
      return;
    }

    const lastPage = Math.max(1, Math.ceil(this.filtered().length / this.store.pageSize()));
    this.store.page.set(Math.min(this.store.page(), lastPage));
    this.updateQueryParams();

    this.notification.error(
      'Karyawan dihapus',
      `${employee.firstName} ${employee.lastName} berhasil dihapus.`,
      { nzPlacement: 'topRight' },
    );
  }
}
