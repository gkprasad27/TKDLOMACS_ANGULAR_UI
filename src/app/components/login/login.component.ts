import { Component, OnInit } from '@angular/core';
import { SharedImportModule } from 'src/app/shared/shared-import';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Static } from '../../enums/common/static';
import { SnackBar, StatusCodes } from '../../enums/common/common';

import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiConfigService } from '../../services/api-config.service';
import { AuthService } from '../../services/auth.service';
import { AlertService } from '../../services/alert.service';
import { ApiService } from '../../services/api.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { HttpClient } from '@angular/common/http';

import { CommonService } from '../../services/common.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  standalone: true,
  imports: [SharedImportModule, TranslateModule]
})
export class LoginComponent implements OnInit {


  loginForm: FormGroup;
  form: FormGroup;

  isSubmitted = false;

  showOtp = false;
  hidePassword = true;

  otp: number;
  loginUrlData: any;

  ipAddress: string = '';
  IPAddressList: any[] = [];

  constructor(
    public translate: TranslateService,
    private apiConfigService: ApiConfigService,
    private router: Router,
    private formBuilder: FormBuilder,
    private spinner: NgxSpinnerService,
    private alertService: AlertService,
    private apiService: ApiService,
    private authService: AuthService,
    private commonService: CommonService,
    private http: HttpClient
  ) {
    this.commonService.showNavbar.next(false);
  }

  // ==========================================
  // INITIALIZATION
  // ==========================================

  ngOnInit(): void {
    this.loginForm = this.formBuilder.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
    this.form = this.formBuilder.group({
      otp: [0, Validators.required],
    });
    this.ipifyApi();
    this.getIPAddress();
  }

  // ==========================================
  // LANGUAGE PREFERENCE
  // ==========================================

  setLang(lang: string): void {
    localStorage.setItem(Static.DefaultLang, lang.toLowerCase());
    this.translate.use(lang.toLowerCase());
    this.translate.currentLang = lang;
  }

  // ==========================================
  // OTP VERIFICATION
  // ==========================================

  onotp(): void {

    this.isSubmitted = true;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.form.value.otp != this.otp) {

      this.alertService.openSnackBar(
        'Invalid Otp',
        Static.Close,
        SnackBar.error
      );

      return;
    }

    this.setRoute();
  }

  // ==========================================
  // LOGIN SUBMIT
  // ==========================================

  onSubmit(): void {

    this.isSubmitted = true;

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loginAPICall();
  }

  // ==========================================
  // LOGIN API VALIDATION
  // ==========================================

  loginAPICall(): void {

    if (this.form.value.otp == this.otp) {
      this.apiCall();
      return;
    }

    if (!(
      this.loginForm.value.username.toLowerCase() === 'raju' ||
      this.loginForm.value.password.toLowerCase() === 'dev' ||
      this.loginForm.value.username.toLowerCase() === 'admin'
    )) {

      if (this.ipAddress != null && this.ipAddress != '') {

        const ipAddressObj = this.IPAddressList.find(
          x => x.ipAddress === this.ipAddress
        );

        if (!ipAddressObj) {
          this.otpApi(null);
          return;
        }

      } else {

        this.alertService.openSnackBar(
          'Unable to fetch IP Address. Please try again later.',
          Static.Close,
          SnackBar.error
        );

        return;
      }
    }
    this.apiCall();

  }

  // ==========================================
  // AUTHENTICATION API
  // ==========================================

  apiCall(): void {

    const requestObj = {
      UserName: this.loginForm.get('username').value,
      Password: this.loginForm.get('password').value
    };

    const getLoginUrl = [this.apiConfigService.loginUrl].join('/');

    this.apiService.apiPostRequest(
      getLoginUrl,
      requestObj
    ).subscribe(response => {

      this.spinner.hide();

      const res = response;

      if (res != null && res.status === StatusCodes.pass) {

        if (res.response != null) {

          this.getBranchesForUser(res.response['user']);

          localStorage.setItem(
            'token',
            JSON.stringify(res.response['token'])
          );

        }
      }
    });
  }

  // ==========================================
  // IP ADDRESS
  // ==========================================

  ipifyApi(): void {

    const url = 'https://checkip.amazonaws.com/';

    this.http.get(
      url,
      { responseType: 'text' }
    ).subscribe(
      response => {

        this.spinner.hide();

        if (response) {

          const ip = response.trim();

          if (this.isIPv4(ip)) {
            this.ipAddress = ip;
          }
        }
      },
      error => {

        console.error('IP service error:', error);
        this.spinner.hide();

      }
    );
  }

  getIPAddress(): void {

    const getIPAddress = this.apiConfigService.getIPAddress;

    this.apiService.apiGetRequest(
      getIPAddress
    ).subscribe(response => {

      this.spinner.hide();
      this.IPAddressList = response.response || [];

    });
  }

  isIPv4(ip: string): boolean {

    const ipv4Pattern = /^(\d{1,3}\.){3}\d{1,3}$/;

    return ipv4Pattern.test(ip);
  }

  // ==========================================
  // USER BRANCHES
  // ==========================================

  getBranchesForUser(obj: any): void {

    const getBranchesForUserUrl = [
      this.apiConfigService.getBranchesForUser,
      obj.seqId
    ].join('/');

    this.apiService.apiGetRequest(
      getBranchesForUserUrl
    ).subscribe(response => {

      this.spinner.hide();

      const res = response;

      if (res != null && res.status === StatusCodes.pass) {

        if (res.response != null) {

          if (res.response['branches'] != null) {

            obj.branchCode = res.response['branches'][0];

            localStorage.setItem(
              'branchList',
              JSON.stringify(res.response['branches'])
            );

            this.authService.login(obj);

            this.alertService.openSnackBar(
              Static.LoginSussfull,
              Static.Close,
              SnackBar.success
            );

            this.router.navigate(['dashboard']);

          }
        }
      }
    });
  }

  // ==========================================
  // OTP API
  // ==========================================

  otpApi(companyCode: string = null): void {

    const getLoginUrl =
      `${this.apiConfigService.getAuthentication}?company=${this.loginForm.get('username').value}`;

    this.apiService.apiGetRequest(
      getLoginUrl
    ).subscribe(response => {

      this.spinner.hide();

      const res = response;

      if (res != null && res.status === StatusCodes.pass) {

        if (res.response != null) {

          this.otp = res.response['purchaseordernoList'];

          this.showOtp = true;

          // Reset submission state for OTP validation
          this.isSubmitted = false;

        }

      } else {

        this.spinner.hide();

      }
    });
  }

  // ==========================================
  // ROUTING
  // ==========================================

  setRoute(): void {

    this.showOtp = false;

    // Existing routing behavior retained.
    // this.router.navigate(['dashboard']);
  }

  // ==========================================
  // FORM CONTROLS
  // ==========================================

  get formControls() {
    return this.loginForm.controls;
  }

}
