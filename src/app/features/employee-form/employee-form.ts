import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { EMPLOYEE_STATUSES, GROUPS } from '../../core/data/employee-options';
import { Employee } from '../../core/models/employee.model';
import { EmployeeStore } from '../../core/services/employee-store.service';
import { requiredTrimmed } from '../../core/validators/required-trimmed.validator';

const notFutureDate: ValidatorFn = (control) => {
  const date = control.value as Date | null;

  if (!date) {
    return null;
  }

  if (Number.isNaN(date.getTime()) || date.getTime() > Date.now()) {
    return { futureDate: true };
  }

  return null;
};

const finiteSalary: ValidatorFn = (control) => {
  const value = control.value as number | null;

  if (value !== null && !Number.isFinite(Number(value))) {
    return { numeric: true };
  }

  return null;
};

@Component({
  imports: [
    CurrencyPipe,
    ReactiveFormsModule,
    RouterLink,
    NzButtonModule,
    NzDatePickerModule,
    NzInputModule,
    NzSelectModule,
  ],
  selector: 'app-employee-form',
  styleUrl: './employee-form.less',
  templateUrl: './employee-form.html',
})
export class EmployeeForm {
  private readonly store = inject(EmployeeStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly notification = inject(NzNotificationService);
  readonly groups = GROUPS;
  readonly statuses = EMPLOYEE_STATUSES;
  readonly timeOptions = { nzFormat: 'HH:mm' };
  readonly submitted = signal(false);
  readonly hasEmployeeId = this.route.snapshot.paramMap.has('id');
  readonly employeeId = Number(this.route.snapshot.paramMap.get('id'));
  readonly isDetail = this.route.snapshot.data['mode'] === 'detail';
  readonly isEdit = this.hasEmployeeId && !this.isDetail;
  readonly employee =
    this.hasEmployeeId && Number.isInteger(this.employeeId) && this.employeeId > 0
      ? this.store.getById(this.employeeId)
      : undefined;
  readonly disableFutureDate = (date: Date): boolean => date.getTime() > Date.now();

  readonly form = new FormGroup({
    username: new FormControl('', {
      nonNullable: true,
      validators: [requiredTrimmed],
    }),
    firstName: new FormControl('', {
      nonNullable: true,
      validators: [requiredTrimmed],
    }),
    lastName: new FormControl('', {
      nonNullable: true,
      validators: [requiredTrimmed],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [requiredTrimmed, Validators.email],
    }),
    birthDate: new FormControl<Date | null>(null, {
      validators: [Validators.required, notFutureDate],
    }),
    basicSalary: new FormControl<number | null>(null, {
      validators: [Validators.required, Validators.min(0), finiteSalary],
    }),
    status: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    group: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    description: new FormControl('', {
      nonNullable: true,
      validators: [requiredTrimmed],
    }),
  });

  constructor() {
    if (this.employee) {
      this.form.patchValue(this.employee);
    }

    if (this.isDetail) {
      this.form.disable({ emitEvent: false });
    }
  }

  showError(name: keyof EmployeeForm['form']['controls']): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || this.submitted());
  }

  submit(): void {
    if (this.isDetail) {
      return;
    }

    this.submitted.set(true);
    this.form.markAllAsTouched();

    if (this.form.invalid) {
      return;
    }

    const data = this.form.getRawValue();
    const status = data.status;

    if (status !== 'Active' && status !== 'Inactive') {
      return;
    }

    const employeeData: Omit<Employee, 'id'> = {
      username: data.username.trim(),
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      email: data.email.trim(),
      birthDate: data.birthDate!,
      basicSalary: Number(data.basicSalary),
      status,
      group: data.group,
      description: data.description.trim(),
    };

    if (this.isEdit) {
      if (!this.store.update(this.employeeId, employeeData)) {
        return;
      }

      this.notification.warning(
        'Karyawan diperbarui',
        `${employeeData.firstName} ${employeeData.lastName} berhasil diperbarui.`,
        { nzPlacement: 'topRight' },
      );
    } else {
      this.store.add(employeeData);

      this.notification.success(
        'Karyawan ditambahkan',
        `${employeeData.firstName} ${employeeData.lastName} berhasil disimpan.`,
        { nzPlacement: 'topRight' },
      );
    }

    void this.router.navigate(['/admin/employees'], { queryParamsHandling: 'preserve' });
  }
}
