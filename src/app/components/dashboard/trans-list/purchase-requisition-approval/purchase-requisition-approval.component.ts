import { Component, OnInit, ViewChild } from '@angular/core';
import { SharedImportModule } from 'src/app/shared/shared-import';
import { TranslateModule } from '@ngx-translate/core';
import { TextFieldModule } from '@angular/cdk/text-field';
import { UntypedFormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonService } from '../../../../services/common.service';
import { ApiConfigService } from '../../../../services/api-config.service';

import { ApiService } from '../../../../services/api.service';

import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { SnackBar, StatusCodes } from '../../../../enums/common/common';
import { AlertService } from '../../../../services/alert.service';
import { Static } from '../../../../enums/common/static';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { MatAutocompleteModule } from '@angular/material/autocomplete';

@Component({
  selector: 'app-purchase-requisition-approval',
  templateUrl: './purchase-requisition-approval.component.html',
  styleUrls: ['./purchase-requisition-approval.component.scss'],
  standalone: true,
  imports: [SharedImportModule, TranslateModule, TextFieldModule, MatAutocompleteModule]
})
export class PurchaseRequisitionApprovalComponent implements OnInit {


  branchFormData: FormGroup;

  getBranchesListArray: any[] = [];
  getProductByProductCodeArray: any[] = [];

  displayedColumns: string[] = ['productCode', 'productName', 'qty', 'availbleQtyinBranch', 'availbleQtyinGowdown', 'approvedQty'];
  dataSource: MatTableDataSource<any>;

  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;

  tableFormData: FormGroup;
  routeUrl = '';
  receiptNo: any;


  constructor(
    private formBuilder: UntypedFormBuilder,
    private commonService: CommonService,
    private apiConfigService: ApiConfigService,
    private apiService: ApiService,
    private router: Router,
    private alertService: AlertService,
    private activatedRoute: ActivatedRoute,
    private spinner: NgxSpinnerService,
  ) {
    this.branchFormData = this.formBuilder.group({
      branch: [null],
      branchName: [null],
      requisitionNo: [null],
      requisitionDate: [(new Date()).toISOString()],
      id: '0',
    });
    const user = JSON.parse(localStorage.getItem('user'));
    const allowedRoles = ['1', '86', '87', '88', '89', '90', '97', '100'];
    if (!allowedRoles.includes(String(user?.role))) {
      this.branchFormData.controls['branch'].disable();
    }
  }

  ngOnInit() {
    this.allApis();
  }

  allApis() {
    const getCashPaymentBranchesListUrl = this.apiConfigService.getCashPaymentBranchesList;

    // Use forkJoin to run both APIs in parallel
    import('rxjs').then(rxjs => {
      rxjs.forkJoin([
        this.apiService.apiGetRequest(getCashPaymentBranchesListUrl),
      ]).subscribe(([branchesList]) => {
        this.spinner.hide();

        if (!this.commonService.checkNullOrUndefined(branchesList) && branchesList.status === StatusCodes.pass) {
          if (!this.commonService.checkNullOrUndefined(branchesList.response)) {
            this.getBranchesListArray = branchesList.response['BranchesList'];
            this.setBranchCode();
          }
        }

      });
    });

    this.activatedRoute.params.subscribe(params => {
      if (params.id1 != 'New') {
        this.routeUrl = params.id1;
        if (params.value != null) {
          this.getprreqDeatilList(params.value);
          this.branchFormData.disable()
        }
      }
    });

  }

  setBranchCode() {
    const bname = this.getBranchesListArray.find(fromBranchCode => +fromBranchCode.id == (+this.branchFormData.get('branch').value));
    if (bname) {
      this.branchFormData.patchValue({
        branchName: bname.text
      });
    }
  }

  getprreqDeatilList(id) {
    const getInvoiceDeatilListUrl = [this.apiConfigService.getprreqDeatilList, id].join('/');
    this.apiService.apiGetRequest(getInvoiceDeatilListUrl).subscribe(
      response => {
        this.spinner.hide();
        const res = response;
        if (res != null && res.status === StatusCodes.pass) {
          if (res?.response?.PrreqDeatilList?.length) {
            this.dataSource = new MatTableDataSource(res.response['PrreqDeatilList']);
          }
          this.branchFormData.patchValue(res?.response?.PrreqMasterData);
          this.branchFormData.patchValue({
            branch: +res?.response?.PrreqMasterData?.branch
          })
          this.setBranchCode();
        }
      });
  }

  genaratereceiptNo(branch?) {
    let genarateVoucherNoUrl;
    if (branch != null) {
      genarateVoucherNoUrl = [this.apiConfigService.getprreqreceiptnosList, branch].join('/');
    } else {
      genarateVoucherNoUrl = [this.apiConfigService.getprreqreceiptnosList, this.branchFormData.get('branch').value].join('/');
    }
    this.apiService.apiGetRequest(genarateVoucherNoUrl).subscribe(
      response => {
        const res = response;
        this.spinner.hide();
        if (res != null && res.status === StatusCodes.pass) {
          if (res.response != null) {
            if (res?.response?.StackissueNo != null) {
              this.receiptNo = res.response['StackissueNo']
              this.branchFormData.patchValue({
                requisitionNo: res.response['StackissueNo']
              });
            }
          }
        }
      });
  }

  //Save Code
  save() {
    // if (this.routeUrl != '') {
    //   return;
    // }
    let tableData = [];
    // let content = '';
    // let availStock = tableData.filter(stock => {
    //   if ((stock?.approvedQty == null || stock?.approvedQty <= 0)) {
    //     content = 'Please enter valid Quantity';
    //     return stock;
    //   }
    //   if (stock.availStock == 0 || ((stock.qty == null) && (stock.rate == null))) {
    //     content = 'Availablilty Stock is 0';
    //     return stock;
    //   }
    // });
    // if (availStock.length) {
    //   this.alertService.openSnackBar(`This Product(${availStock[0].productCode}) ${content}`, Static.Close, SnackBar.error);
    //   return;
    // }
    // if (this.dataSource.data.length == 0) {
    //   this.alertService.openSnackBar(`Product is not added`, Static.Close, SnackBar.error);
    //   return;
    // }
    var index = this.dataSource.data.indexOf(1);
    this.dataSource.data.splice(index, 1);
    this.registerpurreq();
  }

  registerpurreq() {
    const registerStackreceiptsUrl = [this.apiConfigService.registerPurchaserequisitionaaprovalDetails].join('/');
    const requestObj = { PurreqHdr: this.branchFormData.value, PurreqDetail: this.dataSource.data };
    this.apiService.apiPostRequest(registerStackreceiptsUrl, requestObj).subscribe(
      response => {
        this.spinner.hide();
        const res = response;
        if (res != null && res.status === StatusCodes.pass) {
          if (res.response != null) {
            this.alertService.openSnackBar('PurchaseRequisitionapproval Created Successfully..', Static.Close, SnackBar.success);
            this.back();
          }
        }
      });
  }

  back() {
    this.router.navigate(['dashboard/transaction/purchaserequisitionapproval']);
  }

}
