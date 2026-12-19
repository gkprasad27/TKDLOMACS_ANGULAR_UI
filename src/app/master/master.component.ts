import { Component, ViewChild, ElementRef, ViewEncapsulation, AfterViewInit, OnInit, Input } from '@angular/core';


import { Router, ActivatedRoute, RouterOutlet } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';

import { NgxSpinnerService } from 'ngx-spinner';
import { StatusCodes } from '../enums/common/common';
import { DeleteItemComponent } from '../reuse-components/delete-item/delete-item.component';
import { AlertService } from '../services/alert.service';
import { SnackBar } from '../enums/common/common';

import { SharedImportModule } from 'src/app/shared/shared-import';
import { TranslateModule } from '@ngx-translate/core';
import { CommonService } from 'src/app/services/common.service';
import { ApiService } from '../services/api.service';
import { MasterService } from './master.service';
import { SubSidebarComponent } from '../layout/sub-sidebar/sub-sidebar.component';
import { SharedDataService } from '../services/shared-data.service';
import { TableComponent } from '../shared/table/table.component';

@Component({
  selector: 'app-master',
  templateUrl: './master.component.html',
  styleUrls: ['./master.component.scss'],
  standalone: true,
  imports: [
    RouterOutlet,
    SubSidebarComponent,
    SharedImportModule, TranslateModule, TableComponent, DeleteItemComponent]
})
export class MasterComponent implements OnInit {

  tableData: any;
  addOrUpdateData: any;
  tableUrl: any;

  subSidebarCollapsed = false;


  @ViewChild(TableComponent) tableComponent: TableComponent;

  paramId: any;

  constructor(
    private apiService: ApiService,
    private activatedRoute: ActivatedRoute,
    public dialog: MatDialog,
    private mastersService: MasterService,
    private spinner: NgxSpinnerService,
    private alertService: AlertService,
    private commonService: CommonService,
    private router: Router

  ) {

    const user = JSON.parse(localStorage.getItem('user'));
    this.mastersService.branchCode = user.branchCode;
    this.mastersService.role = user.role;

    activatedRoute.params.subscribe(params => {
      this.tableUrl = mastersService.getRouteUrls(params.id);
      this.paramId = params.id;
      if (this.tableUrl != null) {
        if (params.id != 'membermaster') {
          this.getTableData();
        }
        if (this.tableComponent != null) {
          this.tableComponent.defaultValues();
        }
      }

    });

  }

  ngOnInit() {
  }


  onMenuToggle(): void {
    // Handle the menu toggle event here if needed
    this.subSidebarCollapsed = !this.subSidebarCollapsed;
  }


  deleteRecord(value) {
    const dialogRef = this.dialog.open(DeleteItemComponent, {
      width: '1024px',
      data: value,
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result != null) {
        this.spinner.show();
        const deleteCompanyUrl = [this.tableUrl.deleteUrl, result.item[this.tableUrl.primaryKey]].join('/');
        this.apiService.apiDeleteRequest(deleteCompanyUrl, result.item)
          .subscribe(
            response => {
              const res = response;
              if (res != null && res.status === StatusCodes.pass) {
                if (res.response != null) {
                  this.tableComponent.defaultValues();
                  this.getTableData();
                  this.alertService.openSnackBar('Delected Record...', 'close', SnackBar.success);
                }
              }
              this.spinner.hide();
            });
      }
    });
  }

  addOrUpdateEvent(value) {
    if (value.action === 'Delete') {
      this.deleteRecord(value);
    }
    else {
      console.log(value)
      if (this.tableUrl.tabScreen == 'True') {
        this.mastersService.editData = value;
        if (value.action == 'Add') {
          this.router.navigate([this.activatedRoute.snapshot['_routerState'].url, value.action]);
        } else if (value.action == 'Edit') {
          this.router.navigate([this.activatedRoute.snapshot['_routerState'].url, value.action, { value: value.item[this.tableUrl.primaryKey] }]);
        }
      } else {
        const dialogRef = this.dialog.open(this.tableUrl.component, {
          width: '45vw',
          maxWidth: '100vw',
          height: '100vh',
          maxHeight: '100vh',

          position: {
            top: '0',
            right: '0'
          },

          data: value,
          panelClass: 'custom-dialog-container',
          backdropClass: 'side-dialog-backdrop',

          disableClose: true,
          autoFocus: false
        });
        dialogRef.afterClosed().subscribe(result => {
          if (result != null) {
            this.spinner.show();
            if (result.action === 'Add') {
              const addCompanyUrl = [this.tableUrl.registerUrl].join('/');
              this.apiService.apiPostRequest(addCompanyUrl, result.item)
                .subscribe(
                  response => {
                    const res = response;
                    if (res != null && res.status === StatusCodes.pass) {
                      if (res.response != null) {
                        this.tableComponent.defaultValues();
                        if (this.paramId != 'membermaster') {
                          this.getTableData();
                        }
                        this.alertService.openSnackBar('Record Added...', 'close', SnackBar.success);
                      }
                    }
                    this.spinner.hide();
                  });
            } else if (result.action === 'Edit') {
              const updateCompanyUrl = [this.tableUrl.updateUrl].join('/');
              this.apiService.apiUpdateRequest(updateCompanyUrl, result.item)
                .subscribe(
                  response => {
                    const res = response;
                    this.spinner.hide();
                    if (res != null && res.status === StatusCodes.pass) {
                      if (res.response != null) {
                        this.tableComponent.defaultValues();
                        this.getTableData();
                        this.alertService.openSnackBar('Record Updated...', 'close', SnackBar.success);
                      }
                    }
                  });
            }
          }
        });
      }
    }
  }

  getTableData() {
    const user = JSON.parse(localStorage.getItem('user'));
    let url = '';
    if (this.router.url.includes('employee')) {
      url = [this.tableUrl.url, '6'].join('/');
    } else {
      url = this.tableUrl.url;
    }
    this.apiService.apiGetRequest(url)
      .subscribe(
        response => {
          const res = response;
          this.spinner.hide();
          if (res != null && res.status === StatusCodes.pass) {
            if (res.response != null) {
              this.tableData = res.response[this.tableUrl.listName];
            }
          }
        });
  }


}

