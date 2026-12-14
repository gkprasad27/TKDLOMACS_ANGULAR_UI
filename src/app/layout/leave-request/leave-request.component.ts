import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

interface LeaveRequest {
  empCode: string;
  empName: string;
  applicationDate: string;
  leaveType: string;
  leaveFrom: string;
  session1: string;
  leaveTo: string;
  session2: string;
  leaveDays: number;
  reason: string;
}

@Component({
  selector: 'app-leave-request',
  standalone: true,
  templateUrl: './leave-request.component.html',
  styleUrls: ['./leave-request.component.scss'],
  imports: [
    FormsModule,
    MatTableModule,
    MatIconModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule
  ]
})
export class LeaveRequestComponent {

  @Output() addNew = new EventEmitter<void>();

  searchText = '';

  dataSource: LeaveRequest[] = [];
  filteredData: LeaveRequest[] = [];

  displayedColumns: string[] = [
    'empCode',
    'empName',
    'applicationDate',
    'leaveType',
    'leaveFrom',
    'session1',
    'leaveTo',
    'session2',
    'leaveDays',
    'reason',
    'actions'
  ];

  applyFilter(): void {
    const search = this.searchText.trim().toLowerCase();

    if (!search) {
      this.filteredData = [...this.dataSource];
      return;
    }

    this.filteredData = this.dataSource.filter(row =>
      Object.values(row).some(value =>
        String(value).toLowerCase().includes(search)
      )
    );
  }

  refresh(): void {
    this.searchText = '';
    this.applyFilter();

    // Connect your existing Leave Request API here.
  }

  onAddNew(): void {
    this.addNew.emit();

    // Connect your existing Add New form/dialog here.
  }
}