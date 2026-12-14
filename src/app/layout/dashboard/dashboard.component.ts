import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { CommonService } from '../../services/common.service';
import { MainSidebarComponent } from '../main-sidebar/main-sidebar.component';
import { NavbarComponent } from '../navbar/navbar.component';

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
export class DashboardComponent {

  sidebarCollapsed = false;

  constructor(private commonService: CommonService) {
    this.commonService.showNavbar.next(true);
  }

  toggleSidebar(): void {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }
}