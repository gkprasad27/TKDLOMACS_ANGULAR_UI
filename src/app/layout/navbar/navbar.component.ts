import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  OnDestroy
} from '@angular/core';

import { Router, NavigationEnd, RouterModule } from '@angular/router';
import { filter, Subscription } from 'rxjs';

import { CommonService } from '../../services/common.service';
import { AuthService } from '../../services/auth.service';
import { ApiService } from '../../services/api.service';
import { ApiConfigService } from '../../services/api-config.service';
import { AlertService } from '../../services/alert.service';
import { NgxSpinnerService } from 'ngx-spinner';

import { Static } from '../../enums/common/static';
import { SnackBar, StatusCodes } from '../../enums/common/common';

import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';

@Component({
  selector: 'app-navbar',
  standalone: true,
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
  imports: [
    RouterModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule
  ]
})
export class NavbarComponent implements OnInit, OnDestroy {

  @Input() showExpandButton = true;

  @Output() menuToggle = new EventEmitter<void>();

  loginUser: any;
  shiftButton = '';
  employeeShift: string | null = null;
  pageTitle = 'Dashboard';

  iconChange = false;

  private routerSubscription?: Subscription;

  constructor(
    public commonService: CommonService,
    private router: Router,
    private authService: AuthService,
    private apiService: ApiService,
    private apiConfigService: ApiConfigService,
    private spinner: NgxSpinnerService,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.loginUser = JSON.parse(localStorage.getItem('user') || 'null');

    this.updatePageTitle();

    this.routerSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => this.updatePageTitle());

    if (this.showExpandButton && this.loginUser) {
    //  this.GetShiftId();
    }
  }

  ngOnDestroy(): void {
    this.routerSubscription?.unsubscribe();
  }

  onMenuToggle(): void {
    this.iconChange = !this.iconChange;
    this.menuToggle.emit();
  }

  private updatePageTitle(): void {
    const root = this.router.routerState.snapshot.root;
    const params = this.getAllParams(root);

    if (params['id']) {
      this.commonService.routeParam = params['id'];
    } else {
      this.commonService.routeParam = this.router.routerState.snapshot.url
        .split('?')[0]
        .split('/')
        .filter(Boolean)
        .pop() || 'Dashboard';
    }

    this.pageTitle = this.commonService.routeParam;
  }

  private getAllParams(route: any): any {
    let params = {
      ...route.params,
      ...route.queryParams
    };

    if (route.firstChild) {
      params = {
        ...params,
        ...this.getAllParams(route.firstChild)
      };
    }

    return params;
  }

  GetShiftId(): void {
    if (!this.loginUser) {
      return;
    }

    const url = [
      this.apiConfigService.getShiftId,
      this.loginUser.seqId,
      this.loginUser.branchCode
    ].join('/');

    this.apiService.apiGetRequest(url).subscribe(response => {
      const res = response;

      if (res && res.status === StatusCodes.pass) {
        if (res.response != null) {
          this.shiftButton = res.response['ShiftId'] != null
            ? 'ShiftOUT'
            : 'ShiftIN';

          this.employeeShift = res.response['ShiftId'] != null
            ? res.response['ShiftId']
            : null;
        }
      } else if (res && res.status === StatusCodes.fail) {
        this.shiftButton = 'ShiftIN';
      }

      this.spinner.hide();
    });
  }

  logout(): void {
    if (!this.loginUser) {
      return;
    }

    const url = [
      this.apiConfigService.logoutUrl,
      this.loginUser.seqId
    ].join('/');

    this.apiService.apiGetRequest(url).subscribe(response => {
      const res = response;
      this.spinner.hide();

      if (res?.response != null) {
        this.alertService.openSnackBar(
          res.response,
          Static.Close,
          SnackBar.success
        );

        this.authService.logout();
        this.router.navigateByUrl('/login');
      }
    });
  }

  shift(): void {
    if (!this.loginUser) {
      return;
    }

    const url = this.shiftButton === 'ShiftIN'
      ? [
          this.apiConfigService.shiftStart,
          this.loginUser.seqId,
          this.loginUser.branchCode
        ].join('/')
      : [
          this.apiConfigService.shiftTerminate,
          this.employeeShift
        ].join('/');

    this.apiService.apiGetRequest(url).subscribe(response => {
      const res = response;
      this.spinner.hide();

      if (res?.response != null) {
        this.shiftButton = res.response['ShiftId'] != null
          ? 'ShiftOUT'
          : 'ShiftIN';

        this.employeeShift = res.response['ShiftId'] != null
          ? res.response['ShiftId']
          : null;

        const message = res.response['ShiftId'] != null
          ? 'Shift IN'
          : 'Shift Out';

        this.alertService.openSnackBar(
          `Successfully ${message}`,
          Static.Close,
          SnackBar.success
        );
      }
    });
  }
}