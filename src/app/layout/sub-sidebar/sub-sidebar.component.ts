import { Component, EventEmitter, Output, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { SharedDataService } from 'src/app/services/shared-data.service';

interface SubMenuItem {
  displayName: string;
  route: string;
  screenType: string;
  icon?: string;
}

@Component({
  selector: 'app-sub-sidebar',
  standalone: true,
  templateUrl: './sub-sidebar.component.html',
  styleUrls: ['./sub-sidebar.component.scss'],
  imports: [
    FormsModule,
    MatIconModule,
    MatButtonModule,
    MatListModule,
    MatFormFieldModule,
    MatInputModule
  ]
})
export class SubSidebarComponent {

  iconChange = false;

  searchText = '';

  @Output() menuToggle = new EventEmitter<void>();

  // readonly requests: SubMenuItem[] = [
  //   {
  //     label: 'Leave Applications',
  //     icon: 'calendar_month',
  //     route: 'Leaverequest',
  //     screenType: 'selfservice'
  //   },
  //   {
  //     label: 'Advance Requests',
  //     icon: 'payments',
  //     route: 'advance',
  //     screenType: 'selfservice'
  //   },
  //   {
  //     label: 'Overtime Requests',
  //     icon: 'schedule',
  //     route: 'overtime',
  //     screenType: 'selfservice'
  //   },
  //   {
  //     label: 'Vehicle Requisitions',
  //     icon: 'directions_car',
  //     route: 'vehiclerequisition',
  //     screenType: 'selfservice'
  //   },
  //   {
  //     label: 'Apply OD',
  //     icon: 'location_on',
  //     route: 'applyod',
  //     screenType: 'selfservice'
  //   },
  //   {
  //     label: 'Permission Request',
  //     icon: 'more_time',
  //     route: 'permissionrequest',
  //     screenType: 'selfservice'
  //   }
  // ];

  // readonly approvals: SubMenuItem[] = [
  //   {
  //     label: 'Leave Approval',
  //     icon: 'check_box',
  //     route: 'leaveApproval',
  //     screenType: 'selfservice'
  //   },
  //   {
  //     label: 'OD Approval',
  //     icon: 'approval',
  //     route: 'odApproval',
  //     screenType: 'selfservice'
  //   },
  //   {
  //     label: 'Permission Approval',
  //     icon: 'verified_user',
  //     route: 'permissionapproval',
  //     screenType: 'selfservice'
  //   },
  //   {
  //     label: 'Advance Approval',
  //     icon: 'account_balance_wallet',
  //     route: 'advanceApproval',
  //     screenType: 'selfservice'
  //   },
  //   {
  //     label: 'Vehicle Approval',
  //     icon: 'directions_car',
  //     route: 'vehicleapproval',
  //     screenType: 'selfservice'
  //   }
  // ];

  subMenuItems: SubMenuItem[] = [];
  screenName: string = '';

  constructor(private router: Router, private route: ActivatedRoute, private sharedData: SharedDataService) {

    this.sharedData.data$.subscribe((data: any) => {
      if (data && data.length > 0) {
        const rData = this.route.snapshot.data;
        const obj = data.find(item => item.route === rData.route);
        this.screenName = rData.title;
        this.subMenuItems = obj ? obj.children : [];
      }
    });

  }

  // get filteredRequests(): SubMenuItem[] {
  //   return this.filterItems(this.requests);
  // }

  // get filteredApprovals(): SubMenuItem[] {
  //   return this.filterItems(this.approvals);
  // }

  // private filterItems(items: SubMenuItem[]): SubMenuItem[] {
  //   const search = this.searchText.trim().toLowerCase();

  //   if (!search) {
  //     return items;
  //   }

  //   return items.filter(item =>
  //     item.label.toLowerCase().includes(search)
  //   );
  // }

  navigate(item: SubMenuItem): void {
    this.router.navigate([
      'dashboard',
      item.screenType,
      item.route
    ]);
  }

  isActive(item: SubMenuItem): boolean {
    return this.router.url.toLowerCase().includes(
      item.route.toLowerCase()
    );
  }

  onMenuToggle(): void {
    this.iconChange = !this.iconChange;
    this.menuToggle.emit();
  }

  getIcon(item: SubMenuItem): string {
    if (item.route == 'company') {
      return 'business';
    }

    // Default icon if none is provided
    return 'data_object';
  }
}