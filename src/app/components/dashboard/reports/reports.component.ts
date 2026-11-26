import { Component, ViewChild, ElementRef, ViewEncapsulation, AfterViewInit, OnInit, Input } from '@angular/core';
import { ApiService } from '../../../services/api.service';


import { Router, ActivatedRoute } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { ReportsService } from './reports.service';

import { NgxSpinnerService } from 'ngx-spinner';
import { StatusCodes } from '../../../enums/common/common';
import { DeleteItemComponent } from '../../../reuse-components/delete-item/delete-item.component';
import { ReportTableComponent } from '../../../reuse-components/report-table/report-table.component';
import { AlertService } from '../../../services/alert.service';
import { SnackBar } from '../../../enums/common/common';

import { SharedImportModule } from 'src/app/shared/shared-import';
import { TranslateModule } from '@ngx-translate/core';
import { CommonService } from 'src/app/services/common.service';
import { Static } from 'src/app/enums/common/static';

@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss'],
  standalone: true,
  imports: [SharedImportModule, TranslateModule, ReportTableComponent]
})
export class ReportsComponent implements OnInit {

  tableData: any;
  headerData: any;
  footerData: any;
  tableUrl: any;
  route: any;
  initialData: any;
  @ViewChild(ReportTableComponent) reportTableComponent: ReportTableComponent;

  constructor(
    private apiService: ApiService,
    private activatedRoute: ActivatedRoute,
    public dialog: MatDialog,
    private reportsService: ReportsService,
    private spinner: NgxSpinnerService,
    private alertService: AlertService,
    private commonService: CommonService,
  ) {
    const user = JSON.parse(localStorage.getItem('user'));
    this.reportsService.branchCode = user.branchCode;

    activatedRoute.params.subscribe(params => {
      this.tableUrl = reportsService.getRouteUrls(params.id);
      this.route = params.id;
      if (this.tableUrl != null) {
        // this.getTableData();
        if ((this.reportTableComponent != null)) {
          this.reportTableComponent.defaultValues();
        }
      }

    });
  }

  ngOnInit() {
  }
  generateTableEvent(value) {
    this.spinner.show();
    const getUrl = this.tableUrl.url;
    this.tableData = null;
    this.headerData = null;
    this.footerData = null;

    this.apiService.apiReportGetRequest(getUrl, value)
      .subscribe(
        response => {
          const res = response['body'];
          this.spinner.hide();
          if (res != null && res.status === StatusCodes.pass) {
            if (res.response != null) {
              if (this.route == 'payslip') {
                this.initialData = res.response;
              } else {
                if (this.route == 'Intimate Sale') {
                  this.tableData = this.removeDuplicate(res.response[this.tableUrl.listName])
                } else {
                  this.tableData = res.response[this.tableUrl.listName];
                }
                if (this.tableData === null || this.tableData.length < 0) {
                  this.alertService.openSnackBar('No data found', Static.Close, SnackBar.error);
                }
                this.headerData = res.response['headerList'];
                this.footerData = res.response['footerList'];
              }
            }
            this.alertService.openSnackBar("Data received successfully.", Static.Close, SnackBar.success);
          } else {
            this.headerData = [{
              "empty": "",
              "MonthName": "Month",
      "Address": "Address",
      "ReportDate": "Date",
      "Phone": "Phone",
      "CreatedBy": "Created By"
          }]
            this.tableData = [
              { q: "sdfsdfs", w: 'dfdfs', e: "sdfsdfsd", r: "sdfsdfsdf", t: "dfsdfsd", y: "sdfsdfsfs", u: 'sdfsdfsd', i: "dfgdgdfg", o: "dfgdsfgsf", p: "dfgsfsfses", a: "fsdfsdfsd", s: "Dfgdgdfg", d: "fsdfsd", f: "sdfsdfsdf", g: "sdfsdfsd", h: "dgsfsdf", j:"sfdfsdfsd", k: "sdfsdfsdfs", l: "dfgsfsfd", z: "Sdfsfsfd",x:"Sfsdfsdfsd" },
                          { q: "sdfsdfs", w: 'dfdfs', e: "sdfsdfsd", r: "sdfsdfsdf", t: "dfsdfsd", y: "sdfsdfsfs", u: 'sdfsdfsd', i: "dfgdgdfg", o: "dfgdsfgsf", p: "dfgsfsfses", a: "fsdfsdfsd", s: "Dfgdgdfg", d: "fsdfsd", f: "sdfsdfsdf", g: "sdfsdfsd", h: "dgsfsdf", j:"sfdfsdfsd", k: "sdfsdfsdfs", l: "dfgsfsfd", z: "Sdfsfsfd",x:"Sfsdfsdfsd" },              { q: "sdfsdfs", w: 'dfdfs', e: "sdfsdfsd", r: "sdfsdfsdf", t: "dfsdfsd", y: "sdfsdfsfs", u: 'sdfsdfsd', i: "dfgdgdfg", o: "dfgdsfgsf", p: "dfgsfsfses", a: "fsdfsdfsd", s: "Dfgdgdfg", d: "fsdfsd", f: "sdfsdfsdf", g: "sdfsdfsd", h: "dgsfsdf", j:"sfdfsdfsd", k: "sdfsdfsdfs", l: "dfgsfsfd", z: "Sdfsfsfd",x:"Sfsdfsdfsd" }]
          }
        }, error => {
          this.spinner.hide();
        });
  }
  getTableData() {
    this.spinner.show();
    const getUrl = this.tableUrl.url;

    this.apiService.apiReportGetRequest(getUrl)
      .subscribe(
        response => {
          const res = response['body'];
          if (res != null && res.status === StatusCodes.pass) {
            if (res.response != null) {
              if (this.route == 'Intimate Sale') {
                this.tableData = this.removeDuplicate(res.response[this.tableUrl.listName])
              } else {
                this.tableData = res.response[this.tableUrl.listName];
              }
              if (this.tableData === null || this.tableData.length < 0) {
                this.alertService.openSnackBar('No data found', Static.Close, SnackBar.error);
              }
              this.headerData = res.response['headerList'];
              this.footerData = res.response['footerList'];
            }
          }
          this.spinner.hide();
        }, error => {

        });
  }

  removeDuplicate(data) {
    let array = [];
    let vehicle = '';
    if ((data != null)) {
      if (data.length) {
        for (let i = 0; i < data.length; i++) {
          if (vehicle != data[i].Vehicle) {
            if (vehicle != '') {
              array[i - 1].Qty = data[i - 1].Qty;
              array[i - 1].Amount = data[i - 1].Amount;
            }
            array.push(JSON.parse(JSON.stringify(data[i])));
            vehicle = data[i].Vehicle;
          } else {
            vehicle = data[i].Vehicle;
            array.push(JSON.parse(JSON.stringify(data[i])));
            array[i].Vehicle = null;
          }
          array[i].Qty = null;
          array[i].Amount = null;
        }
      }
    }
    return array;
  }


  // removeDuplicate(data) {
  //   let array = [];
  //   let vehicle = '';
  //   if ((data != null)) {
  //     if (data.length) {
  //       for (let i = 0; i < data.length; i++) {
  //         if (vehicle != data[i].Vehicle) {
  //           array.push(data[i]);
  //           vehicle = data[i].Vehicle;
  //         } else {
  //           vehicle = data[i].Vehicle;
  //           data[i].Vehicle = null;
  //           data[i].Qty = null;
  //           data[i].Amount = null;
  //           array.push(data[i]);
  //         }
  //       }
  //     }
  //   }
  //   return array;
  // }

}
