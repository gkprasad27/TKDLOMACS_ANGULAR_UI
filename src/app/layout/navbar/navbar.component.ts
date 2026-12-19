import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  OnDestroy
} from '@angular/core';

import { Router, NavigationEnd, RouterModule, ActivatedRoute } from '@angular/router';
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
import { SharedDataService } from 'src/app/services/shared-data.service';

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

  @Output() menuToggle = new EventEmitter<void>();

  headerTitle = '';
  pageTitle = '';
  pageRoute = '';
  subMenuItems: any[] = [];

  loginUser: any;
  shiftButton = '';
  employeeShift: string | null = null;

  iconChange = false;

  private routerSubscription?: Subscription;

  constructor(
    public commonService: CommonService,
    private router: Router,
    private authService: AuthService,
    private apiService: ApiService,
    private apiConfigService: ApiConfigService,
    private spinner: NgxSpinnerService,
    private alertService: AlertService,
    private sharedData: SharedDataService
  ) { }

  ngOnInit(): void {
    this.loginUser = JSON.parse(localStorage.getItem('user') || 'null');

    this.updatePageTitle();

    this.routerSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => this.updatePageTitle());

    this.sharedData.data$.subscribe(data => {
      if (data && data.length > 0) {
        this.subMenuItems = data;
        this.updateSubMenuItems();
      }
    });

    this.getShiftId();

  }

  findObjectByKey(list: any[], targetKey: string): any {
    for (const item of list) {
      // 1. Check if the current object matches
      if (item.route === targetKey) {
        return item;
      }

      // 2. If it has nested children, search inside them
      if (item.children && item.children.length > 0) {
        const found = this.findObjectByKey(item.children, targetKey);
        if (found) {
          return { ...found, parent: item }; // Return the found object along with its parent
        }
      }
    }
    return undefined;
  }

  private updateSubMenuItems(): void {
    if (!this.pageRoute || !this.subMenuItems || this.subMenuItems.length === 0) {
      this.headerTitle = 'Dashboard';
      this.pageTitle = '';
      return;
    }
    const obj = this.findObjectByKey(this.subMenuItems, this.pageRoute);
    this.headerTitle = obj ? obj.parent.displayName : '';
    this.pageTitle = obj ? obj.displayName : '';
  }

  private updatePageTitle(): void {
    const root = this.router.routerState.snapshot.root;
    const params = this.getAllParams(root);
    console.log('Params:', params);
    if (params['id']) {
      this.pageRoute = params['id'];
      this.updateSubMenuItems();
    }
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

    return { ...params };
  }

  onMenuToggle(): void {
    this.iconChange = !this.iconChange;
    this.menuToggle.emit();
  }

  ngOnDestroy(): void {
    this.routerSubscription?.unsubscribe();
  }


  getShiftId(): void {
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