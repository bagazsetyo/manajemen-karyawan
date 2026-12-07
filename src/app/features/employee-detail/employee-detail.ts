import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { EmployeeStore } from '../../core/services/employee-store.service';

@Component({
  imports: [CurrencyPipe, DatePipe, RouterLink, NzButtonModule],
  selector: 'app-employee-detail',
  styleUrl: './employee-detail.less',
  templateUrl: './employee-detail.html',
})
export class EmployeeDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(EmployeeStore);
  readonly employee = this.store.getById(Number(this.route.snapshot.paramMap.get('id')));
}
