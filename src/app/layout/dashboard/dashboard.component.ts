import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { CommonService } from '../../services/common.service';
import { MainSidebarComponent } from '../main-sidebar/main-sidebar.component';
import { NavbarComponent } from '../navbar/navbar.component';
import { ApiConfigService } from 'src/app/services/api-config.service';
import { ApiService } from 'src/app/services/api.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { SharedDataService } from 'src/app/services/shared-data.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  imports: [
    RouterOutlet,
    MainSidebarComponent,
    NavbarComponent
  ]
})
export class DashboardComponent implements OnInit {

  sidebarCollapsed = false;

  navItems = [];

  constructor(
    private commonService: CommonService, 
    private apiConfigService: ApiConfigService,
    private apiService: ApiService,
    private spinner: NgxSpinnerService,
    private sharedData: SharedDataService
  ) {
    this.commonService.showNavbar.next(true);
  }

  ngOnInit() {
    this.getMenuList();
  }

  getMenuList() {
    let obj = JSON.parse(localStorage.getItem("user"));
    const getMenuUrl = [this.apiConfigService.getMenuUrl, obj.role].join('/');
    this.apiService.apiGetRequest(getMenuUrl)
      .subscribe(
        menu => {
          this.spinner.hide();
          this.navItems = menu["response"];
          this.sharedData.setData(this.navItems);
        });
  }

  toggleSidebar(): void {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }
}