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
  selector: 'app-purchase-requisition',
  templateUrl: './purchase-requisition.component.html',
  styleUrls: ['./purchase-requisition.component.scss'],
  standalone: true,
  imports: [SharedImportModule, TranslateModule, TextFieldModule, MatAutocompleteModule]
})
export class PurchaseRequisitionComponent implements OnInit {

  branchFormData: FormGroup;

  getBranchesListArray: any[] = [];
  getProductByProductCodeArray: any[] = [];

  displayedColumns: string[] = ['productCode', 'productName', 'qty', 'availbleQtyinBranch', 'availbleQtyinGowdown', 'last30Daysqty', 'approvedQty', 'delete'];
  dataSource: MatTableDataSource<any>;

  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;

  tableFormData: FormGroup;
  tableFormObj = false;
  routeUrl = '';
  receiptNo: any;

  constructor(
    private formBuilder: UntypedFormBuilder,
    private commonService: CommonService,
    private apiConfigService: ApiConfigService,
    private apiService: ApiService,
    private alertService: AlertService,
    private activatedRoute: ActivatedRoute,
    private spinner: NgxSpinnerService,
    private router: Router,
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
      } else {
        this.addTableRow();
        const user = JSON.parse(localStorage.getItem('user'));
        if (user?.branchCode != null) {
          this.branchFormData.patchValue({
            branch: +user.branchCode,
          });
          this.setBranchCode();
          this.genaratereceiptNo(user.branchCode);
          this.formGroup();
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

  addTableRow() {
    const tableObj = {
      productCode: '', productName: '', qty: '', availbleQtyinBranch: '', availbleQtyinGowdown: '', last30Daysqty: '', approvedQty: '', delete: '', text: 'obj'
    };
    if (this.dataSource != null) {
      this.dataSource.data.push(tableObj);
      this.dataSource = new MatTableDataSource(this.dataSource.data);
    } else {
      this.dataSource = new MatTableDataSource([tableObj]);
    }
    this.dataSource.paginator = this.paginator;
  }

  formGroup() {
    this.tableFormData = this.formBuilder.group({
      productCode: [null, [Validators.required]],
      productName: [null, [Validators.required]],
      qty: [null],
      availbleQtyinBranch: [null],
      availbleQtyinGowdown: [null],
      last30Daysqty: [null],
      ApprovedQty: [null],
      availStock: [null],
      delete: [null],
    });
  }

  setToFormModel(text, column, value) {
    this.tableFormObj = true;
    if (text == 'obj') {
      this.tableFormData.patchValue({
        [column]: value
      });
    }
    if (this.tableFormData.valid) {
      this.addTableRow();
      this.formGroup();
    }
  }

  clearQty(index, value, column) {
    this.dataSource.data[index].qty = null;
    this.dataSource.data[index].fQty = null;
    this.dataSource.data[index][column] = value;
    this.dataSource = new MatTableDataSource(this.dataSource.data);
    this.dataSource.paginator = this.paginator;
  }

  deleteRow(i) {
    this.dataSource.data = this.dataSource.data.filter((value, index, array) => {
      return index !== i;
    });
    this.dataSource = new MatTableDataSource(this.dataSource.data);
    this.dataSource.paginator = this.paginator;
    console.log(this.dataSource);
  }

  getProductByProductCode(value) {
    if (value != null && value !== '') {
      const getProductByProductCodeUrl = [this.apiConfigService.getProductByProductCode].join('/');
      this.apiService.apiPostRequest(getProductByProductCodeUrl, { productCode: value }).subscribe(
        response => {
          const res = response;
          if (res != null && res.status === StatusCodes.pass) {
            if (res.response != null) {
              if (res?.response?.products != null) {
                this.getProductByProductCodeArray = res.response['products'];
                this.spinner.hide();
              }
            }
          }
        });
    } else {
      this.getProductByProductCodeArray = [];
    }
  }

  getdata(productCode) {
    console.log(productCode);
    const branch = this.branchFormData.get('branch')?.value;
    if (branch != null && branch !== '' &&
      productCode?.option?.value != null && productCode?.option?.value !== '') {
      const getBillingDetailsRcdUrl = [this.apiConfigService.GetProductListsforpreq, productCode?.option?.value,
      this.branchFormData.get('branch').value].join('/');
      this.apiService.apiGetRequest(getBillingDetailsRcdUrl).subscribe(
        response => {
          const res = response;
          this.spinner.hide();
          if (res != null && res.status === StatusCodes.pass) {
            if (res.response != null) {
              if (res?.response?.productsList != null) {
                this.detailsSection(res.response['productsList']);
              }
            }
          }
        });
    }
  }

  //assign data
  detailsSection(obj) {
    console.log(obj);
    this.dataSource.data = this.dataSource.data.map(val => {
      if (val.productCode == obj.productCode) {
        this.tableFormData.patchValue
          ({
            productCode: obj.productCode,
            productName: obj.productName
          });
        val = obj;
      }
      val.text = 'obj';
      if (val.qty == 0) {
        val.qty = '';
      }
      return val;
    });
    this.setToFormModel(null, null, null);
  }

  //Save Code
  save() {
    var index = this.dataSource.data.indexOf(1);
    this.dataSource.data.splice(index, 1);
    if (this.routeUrl != '') {
      return;
    }
    let availStock = this.dataSource.filteredData.filter(stock => {
      if (stock.availStock == 0 || ((stock.qty == null))) {
        return stock;
      }
    });
    if (availStock.length) {
      this.alertService.openSnackBar(`This Product(${availStock[0].productCode}) 0 Availablilty Stock`, Static.Close, SnackBar.error);
      return;
    }
    if (!this.tableFormObj) {
      this.dataSource.data.pop();
    }
    if (this.dataSource.data.length == 0) {
      return;
    }

    this.registerpurreq();
  }

  registerpurreq() {
    const formData = this.branchFormData.getRawValue();
    const registerStackreceiptsUrl = [this.apiConfigService.registerPurchaserequisitionDetails].join('/');
    const requestObj = { PurreqHdr: formData, PurreqDetail: this.dataSource.data };
    this.apiService.apiPostRequest(registerStackreceiptsUrl, requestObj).subscribe(
      response => {
        const res = response;
        this.spinner.hide();
        if (res != null && res.status === StatusCodes.pass) {
          if (res.response != null) {
            this.alertService.openSnackBar('PurchaseRequisition Created Successfully..', Static.Close, SnackBar.success);
            this.back();
          }
        }
      });
  }

  reset() {
    this.branchFormData.reset();
    this.dataSource = new MatTableDataSource();
    const user = JSON.parse(localStorage.getItem('user'));
    this.branchFormData = this.formBuilder.group
      ({
        requisitionDate: [(new Date()).toISOString()],
        branch: (user.branchCode != null) ? user.branchCode : user.branchCode,
        requisitionNo: [null]
      });
    this.genaratereceiptNo(user.branchCode);
  }

  back() {
    this.router.navigate(['dashboard/transaction/purchaserequisition']);
  }

}
