import { Component, OnInit, ViewChild } from '@angular/core';
import { ApiConfigService } from '../../../../services/api-config.service';
import { ApiService } from '../../../../services/api.service';
import { StatusCodes, SnackBar } from '../../../../enums/common/common';
import { CommonService } from '../../../../services/common.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { ActivatedRoute, Router } from '@angular/router';
import { Static } from '../../../../enums/common/static';
import { AlertService } from '../../../../services/alert.service';
import { DateAdapter, MAT_DATE_FORMATS } from '@angular/material/core';
import { AppDateAdapter, APP_DATE_FORMATS, NonEditableDatepicker } from '../../../../directives/format-datepicker';
import { TableComponent } from '../../../../reuse-components/table/table.component';
import { DatePipe } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { PoHistoryComponent } from './po-history/po-history.component';
// import { IDropdownSettings, NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';

import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslatePipe } from '@ngx-translate/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCardModule } from '@angular/material/card';
import { MatTabsModule } from '@angular/material/tabs';
import { MatDividerModule } from '@angular/material/divider';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TypeaheadModule } from 'ngx-bootstrap/typeahead';
import { VendorMaterialListComponent } from './vendor-material-list/vendor-material-list.component';
import { MatAutocompleteModule } from '@angular/material/autocomplete';

@Component({
  selector: 'app-purcahseorder',
  imports: [CommonModule, MatAutocompleteModule, ReactiveFormsModule, TranslateModule, NonEditableDatepicker, TypeaheadModule, TableComponent, MatFormFieldModule, MatCardModule, MatTabsModule, MatDividerModule, MatSelectModule, MatDatepickerModule, MatInputModule, MatButtonModule, MatIconModule],
  templateUrl: './purcahseorder.component.html',
  styleUrls: ['./purcahseorder.component.scss'],
  providers: [
    { provide: DateAdapter, useClass: AppDateAdapter },
    { provide: MAT_DATE_FORMATS, useValue: APP_DATE_FORMATS },
    DatePipe
  ]
})
export class PurchaseOrderComponent implements OnInit {

  @ViewChild(TableComponent, { static: false }) tableComponent: TableComponent;

  // user details
  loginUser: any;

  // form control
  formData: FormGroup;
  formData1: FormGroup;

  purchaseequisitionDetailslist: any[] = [];
  getProductByProductCodeArray: any[] = [];
  getStateListArray = [];

  taxPercentage: any;














  // sendDynTableData: any;

  // header props
  companyList = [];
  plantList = [];
  deptList = [];
  branchList = [];
  costcenterList = [];
  projectNameList = [];
  wbsList = [];
  termsofDeliveryList = [{ id: "FOR", text: "FOR" },
  { id: "FOB", text: "FOB" }, { id: "CIF", text: "CIF" }, { id: "FAS", text: "FAS" }];

  // details props
  tableData = [];
  dynTableProps: any;
  routeEdit = '';
  routeUrl = '';
  materialList: any;
  pcgroupList: any;
  functionaldeptList: any;
  fcList: any;
  citemList: any;
  locList: any;
  roleList: any;
  qnoList: any;
  ptypeList: any;
  ptermsList: any;
  filesend: any;
  bpaList: any;
  imgShow: any;
  taxCodeList = [];
  mpatternList = [];
  materialCodeList = [];
  ssmastersList = [];
  data: any;

  // dropdownSettings: IDropdownSettings = {
  //   singleSelection: true,
  //   idField: 'saleOrderNo',
  //   textField: 'saleOrderNo',
  //   enableCheckAll: true,
  //   // selectAllText: 'Select All',
  //   // unSelectAllText: 'UnSelect All',
  //   // itemsShowLimit: 3,
  //   allowSearchFilter: true
  // };

  // dropdownSettings1: IDropdownSettings = {
  //   singleSelection: true,
  //   idField: 'description',
  //   textField: 'description',
  //   enableCheckAll: true,
  //   // selectAllText: 'Select All',
  //   // unSelectAllText: 'UnSelect All',
  //   // itemsShowLimit: 3,
  //   allowSearchFilter: true
  // };


  // dropdownSettings2: IDropdownSettings = {
  //   singleSelection: true,
  //   idField: 'id',
  //   textField: 'text',
  //   enableCheckAll: true,
  //   // selectAllText: 'Select All',
  //   // unSelectAllText: 'UnSelect All',
  //   // itemsShowLimit: 3,
  //   allowSearchFilter: true
  // };

  // dropdownSettings3: IDropdownSettings = {
  //   singleSelection: true,
  //   idField: 'materialCode',
  //   textField: 'materialName',
  //   enableCheckAll: true,
  //   // selectAllText: 'Select All',
  //   // unSelectAllText: 'UnSelect All',
  //   // itemsShowLimit: 3,
  //   allowSearchFilter: true
  // };


  constructor(
    public commonService: CommonService,
    private formBuilder: FormBuilder,
    private apiConfigService: ApiConfigService,
    private apiService: ApiService,
    private alertService: AlertService,
    private spinner: NgxSpinnerService,
    public route: ActivatedRoute,
    private router: Router,
    private datepipe: DatePipe,
    public dialog: MatDialog
  ) {
    this.loginUser = JSON.parse(localStorage.getItem('user'));
    // if (!this.commonService.checkNullOrUndefined(this.route.snapshot.params.value)) {
    //   this.routeEdit = this.route.snapshot.params.value;
    // }
    // if (!this.commonService.checkNullOrUndefined(this.route.snapshot.params.id)) {
    //   this.routeUrl = this.route.snapshot.params.id;
    // }
  }

  ngOnInit() {
    this.formDataGroup();
    this.allApis();
    this.getPurchaserequisitionDetails();


    // this.getCompanyList();
    // this.getTaxRatesList();
    // this.getModelPatternList();
    // this.getPurchaseGroupData();
    // setTimeout(() => {
    //   this.spinner.hide();
    // }, 3000);
  }


  formDataGroup() {

    this.formData = this.formBuilder.group({

      saleOrderNo: [null],
      purchaseOrderDate: [null, Validators.required],
      supplierCode: [null, [Validators.required]],
      supplierName: [null, [Validators.required]],
      deliveryDate: [null],
      dispatchMode: [null],
      termsofDelivery: [null],
      termsOfPayment: [null],
      advance: [null],

      stateCode: [37],
      stateName: ['ANDHRA PRADESH'],
      totalCgst: [null],
      totalSgst: [null],
      totalIgst: [null],
      amount: [''],
      totalTax: [''],
      totalAmount: [''],
      totaltaxAmount: [''],
      grandTotal: ['']

    });
    this.formData1 = this.formBuilder.group({

      approvedQty: ['', Validators.required],
      rate: ['', Validators.required],
      taxCode: [''],
      netWeight: [''],
      productCode: ['', Validators.required],

      qty: [''],
      availbleQtyinBranch: [''],
      availbleQtyinGowdown: [''],
      last30Daysqty: [''],
      productId: [''],
      productName: [''],
      purchasereqisitionid: [0],
      requisitionDetailId: [''],
      requitionNo: [''],
      status: [''],

      highlight: false,
      changed: false,
      index: 0,

      
      action: [[
        { id: 'Edit', type: 'edit' },
        { id: 'Delete', type: 'delete' }
      ]],
      cgst: 0,
      sgst: 0,
      igst: 0,
      grossAmount: 0

      // materialCode: [''],
      // materialName: [''],
      // material: [''],
      // discount: [''],
      // availableQTY: [''],
      // givenQty: [''],
      // // purchaseOrderNumber: [''],
      // id: 0,
      // diemntions: [''],
      // dimentions: [''],
      // hsnsac: [''],
      // soQty: 0,
      // poQty: 0,
      // deliveryDate: [''],
      // status: [''],
      // saleOrderNo: [''],
      // supplierCode: [''],
      // total: [''],
      // type: ['add'],
      // action: [[
      //   { id: 'Edit', type: 'edit' },
      //   { id: 'Delete', type: 'delete' },
      //   { id: 'View', type: 'view' },
      //   { id: 'View1', type: 'view' }
      // ]],
    });
  }


  getPurchaserequisitionDetails() {
    const getInvoiceDetailstUrl = [this.apiConfigService.getPurchaserequisitionDetailsListLoad, this.loginUser.branchCode].join('/');
    this.apiService.apiPostRequest(getInvoiceDetailstUrl, { role: this.loginUser.role }).subscribe(
      response => {
        this.spinner.hide();
        const res = response;
        if (res != null && res.status === StatusCodes.pass) {
          if (res?.response?.PurchaseequisitionDetailslist?.length) {
            this.purchaseequisitionDetailslist = res?.response?.PurchaseequisitionDetailslist;
          }
        }
      });
  }

  allApis() {
    const getStateListUrl = this.apiConfigService.getStateList;

    // Use forkJoin to run both APIs in parallel
    import('rxjs').then(rxjs => {
      rxjs.forkJoin([
        this.apiService.apiGetRequest(getStateListUrl),
      ]).subscribe(([stateList]) => {
        this.spinner.hide();

        if (!this.commonService.checkNullOrUndefined(stateList) && stateList.status === StatusCodes.pass) {
          if (!this.commonService.checkNullOrUndefined(stateList.response)) {
            this.getStateListArray = stateList.response['StateList'];
            if (this.formData.get('stateCode').value != null) {
              this.getSelectedState();
            }
          }
        }

      });
    });

  }

  getSelectedState() {
    const getSelectedStateUrl = [this.apiConfigService.getPurchaseSelectedState, this.formData.get('stateCode').value].join('/');
    this.apiService.apiGetRequest(getSelectedStateUrl).subscribe(
      response => {
        const res = response;
        this.spinner.hide();
        if (res != null && res.status === StatusCodes.pass) {
          if (res.response != null) {
            if (res?.response?.StateList?.length > 0) {
              const taxP = res.response['StateList'][0];
              this.formData.patchValue({
                stateCode: taxP.stateCode,
                stateName: taxP.stateName
              });
              if (taxP.igst == 0) {
                this.taxPercentage = true;
              } else {
                this.taxPercentage = false;
              }
            }
          }
        }
      });
  }


  searchTimeout: any;
  onSupplierInput(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    // Clear previous timer
    clearTimeout(this.searchTimeout);
    if (!value || value.trim().length < 2) {
      this.purchaseequisitionDetailslist = [];
      return;
    }
    // API call after 3 seconds of inactivity
    this.searchTimeout = setTimeout(() => {
      const getCashPartyAccountUrl = [this.apiConfigService.getPurchaseCashPartyAccount, value].join('/');
      this.apiService.apiGetRequest(getCashPartyAccountUrl).subscribe(
        response => {
          const res = response;
          this.spinner.hide();
          if (res != null && res.status === StatusCodes.pass) {
            if (res.response != null) {
              if (res?.response?.CashPartyAccount != null) {
                this.formData.patchValue({
                  supplierName: res.response['CashPartyAccount']['ledgerCode'] + ' - ' + res.response['CashPartyAccount']['ledgerName'],
                  supplierCode: res.response['CashPartyAccount']['ledgerCode']
                });
              } else {
                this.formData.patchValue({
                  supplierName: ''
                });
                this.alertService.openSnackBar(`Supplier Code not found`, Static.Close, SnackBar.error);
              }
            }
          } else {
            this.formData.patchValue({
              supplierName: ''
            });
            this.alertService.openSnackBar(`Supplier Code not found`, Static.Close, SnackBar.error);
          }
        });
    }, 1000);
  }

  purchaseRequisitionChange() {
    const obj = this.purchaseequisitionDetailslist.find((p: any) => p.requisitionNo == this.formData.value.saleOrderNo)
    const taxCodeUrl = [this.apiConfigService.getPrreqDeatilList, obj.id].join('/');
    this.apiService.apiGetRequest(taxCodeUrl)
      .subscribe(
        response => {
          const res = response;
          this.spinner.hide();
          if (!this.commonService.checkNullOrUndefined(res) && res.status === StatusCodes.pass) {
            if (!this.commonService.checkNullOrUndefined(res.response)) {
              const updateRes = res.response['PrreqDeatilList'];
              updateRes.forEach((u: any, index: number) => {
                u.index = index + 1;
                u.action = [
                  { id: 'Edit', type: 'edit' },
                  { id: 'Delete', type: 'delete' },
                ];
              }
              )
              this.tableData = res.response['PrreqDeatilList'];
            }
          }
        });
  }

  editOrDeleteEvent(value) {
    if (value.action === 'Delete') {
      this.deletePurchaseOrder(value.item)
    } else {
      this.formData1.patchValue(value.item);
      this.getProductDeatilsSectionRcd();
    }
  }

  deletePurchaseOrder(item: any) {
    const obj = {
      item: {
        requisitionDetailId: item.requisitionDetailId
      },
      primary: 'requisitionDetailId'
    }
    this.commonService.deletePopup(obj, (flag: any) => {
      if (flag) {
        this.tableComponent.defaultValues();
        this.tableData = this.tableData.filter((res: any) => res.index != item.index);
        this.calculateAmount();
        this.resetForm();
        this.alertService.openSnackBar('Delected Record...', 'close', SnackBar.success);
      }
    })
  }

  resetForm() {
    this.formData1.reset();
    this.formData1.patchValue({
      index: 0,
      purchasereqisitionid: 0,
      action: [
        { id: 'Edit', type: 'edit' },
        { id: 'Delete', type: 'delete' },
      ],
      type: 'add'
    });
  }

  getProductByProductCode(value) {
    if (value != null && value !== '') {
      const getProductByProductCodeUrl = this.apiConfigService.getProductByProductCode;
      this.apiService.apiPostRequest(getProductByProductCodeUrl, { productCode: value }).subscribe(
        response => {
          const res = response;
          this.spinner.hide();
          if (res != null && res.status === StatusCodes.pass) {
            if (res.response != null) {
              if (res?.response?.products != null) {
                this.getProductByProductCodeArray = res.response['products'];
              }
            }
          }
        });
    } else {
      this.getProductByProductCodeArray = [];
    }
  }

  addNewData(event: any) {
    this.resetForm();
    const index = this.tableData.findIndex((t: any) => t.productCode == event.option.value);
    if (index != -1) {
      this.alertService.openSnackBar(`Product is already added`, Static.Close, SnackBar.error);
      return;
    }
    this.formData1.patchValue({ productCode: event.option.value });
    this.getProductDeatilsSectionRcd();
  }

  getProductDeatilsSectionRcd() {
    const getProductDeatilsSectionRcdUrl = this.apiConfigService.getProductDeatilsSectionRcd;
    this.apiService.apiPostRequest(getProductDeatilsSectionRcdUrl, { branchCode: this.loginUser.branchCode, productCode: this.formData1.value.productCode }).subscribe(
      response => {
        const res = response;
        this.spinner.hide();
        if (res != null && res.status === StatusCodes.pass) {
          if (res.response != null) {
            if ((res.response['ProductDeatilsSectionRcd'] != null)) {
              this.formData1.patchValue({
                rate: res.response['ProductDeatilsSectionRcd']?.rate,
                cgst: res.response['ProductDeatilsSectionRcd']?.cgst,
                igst: res.response['ProductDeatilsSectionRcd']?.igst,
                sgst: res.response['ProductDeatilsSectionRcd']?.sgst,
                productId: res.response['ProductDeatilsSectionRcd']?.productId,
                productName: res.response['ProductDeatilsSectionRcd']?.productName,
                purchasereqisitionid: 0
              })
            }
          }
        }
      });
  }

  calculateAmount() {
    let totaltaxAmount = 0;
    let totalAmount = 0;
    let gTotal = 0;
    for (let a = 0; a < this.tableData.length; a++) {
        this.tableData[a].grossAmount = (this.tableData[a].approvedQty * this.tableData[a].rate).toFixed(2)
        let tax = (this.taxPercentage) ? (this.tableData[a].cgst + this.tableData[a].sgst) : this.tableData[a].igst;
        let amountTax = (+this.tableData[a].grossAmount * (tax + 100)) / 100;
        let totalTax = (amountTax - (+this.tableData[a].grossAmount));
        totalAmount = totalAmount + (+this.tableData[a].grossAmount);
        totaltaxAmount = totaltaxAmount + totalTax;
        gTotal = totalAmount + totaltaxAmount;
    }

    this.formData.patchValue({
      totalAmount: (totalAmount != null) ? totalAmount.toFixed(2) : null,
      totaltaxAmount: (totaltaxAmount != null) ? (totaltaxAmount).toFixed(2) : null,
    });

    this.formData.patchValue({
      grandTotal: (totalAmount + totaltaxAmount).toFixed(2),
      totalCgst: (this.taxPercentage) ? (totaltaxAmount / 2).toFixed(2) : 0,
      totalSgst: (this.taxPercentage) ? (totaltaxAmount / 2).toFixed(2) : 0,
      totalIgst: (!this.taxPercentage) ? (totaltaxAmount).toFixed(2) : 0,
    })

  }

  saveForm() {
    if (this.formData1.invalid) {
      return;
    }
    if (this.formData1.value.approvedQty <= 0) {
      this.alertService.openSnackBar(`Quantity must be at least 1`, Static.Close, SnackBar.error);
      return;
    }
    if (this.formData1.value.rate <= 0) {
      this.alertService.openSnackBar(`Rate must be at least 1`, Static.Close, SnackBar.error);
      return;
    }
    this.formData1.patchValue({
      highlight: true,
      changed: true,
    });
    let data: any = this.tableData;
    this.tableData = null;
    this.tableComponent.defaultValues();
    if (this.formData1.value.index == 0) {
      this.formData1.patchValue({
        index: data ? (data.length + 1) : 1
      });
      const obj = this.formData1.getRawValue();
      data = [obj, ...data];
    } else {
      const obj = this.formData1.getRawValue();
      console.log(obj);
      data = data.map((res: any) => res = res.index == this.formData1.value.index ? obj : res);
            console.log(obj);

    }
    setTimeout(() => {
      this.tableData = data;
      this.calculateAmount();
    });
    this.resetForm();
  }


  save() {
    const flag = this.tableData.some((t: any) => t.changed)
    if (this.tableData.length == 0 || this.formData.invalid || !flag) {
      this.formData.markAllAsTouched();
      return;
    }
    this.savepurcahseorder();
  }

  savepurcahseorder() {
    const addprorder = this.apiConfigService.addPurchaseOrder;
    const obj = this.formData.getRawValue();
    obj.purchaseOrderDate = obj.purchaseOrderDate ? this.datepipe.transform(obj.purchaseOrderDate, 'MM-dd-yyyy') : '';
    obj.deliveryDate = obj.deliveryDate ? this.datepipe.transform(obj.deliveryDate, 'MM-dd-yyyy') : '';
    const arr = this.tableData.filter((d: any) => d.changed);
    const requestObj = { poHdr: obj, poDtl: arr };
    this.apiService.apiPostRequest(addprorder, requestObj).subscribe(
      response => {
        const res = response;
        this.spinner.hide();
        if (!this.commonService.checkNullOrUndefined(res) && res.status === StatusCodes.pass) {
          if (!this.commonService.checkNullOrUndefined(res.response)) {
            this.alertService.openSnackBar('Purchase Order created Successfully..', Static.Close, SnackBar.success);
            this.router.navigate(['/dashboard/transaction/purchaseorder'])
          }
        }
      });
  }


  back() {
      this.router.navigate(['dashboard/transaction/purchaseorder'])
  }

  reset() {
    this.tableData = [];
    this.resetForm();
  }


}
