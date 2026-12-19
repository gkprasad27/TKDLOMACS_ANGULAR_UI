import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { NgClass } from '@angular/common';
import { SharedDataService } from 'src/app/services/shared-data.service';
import { filter, Subscription } from 'rxjs';

@Component({
  selector: 'app-main-sidebar',
  standalone: true,
  templateUrl: './main-sidebar.component.html',
  styleUrls: ['./main-sidebar.component.scss'],
  imports: [
    RouterModule,
    MatIconModule,
    MatListModule,
    MatButtonModule,
    NgClass
  ]
})
export class MainSidebarComponent implements OnDestroy {

  @Input() navItems: any[] = [];

  route: string = 'dashboard';
  pageRoute: string = '';

  private routerSubscription?: Subscription;


  constructor(public router: Router, private sharedData: SharedDataService
  ) {

    this.routerSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => this.updatePageTitle());

    this.sharedData.data$.subscribe(data => {
      if (data && data.length > 0) {
        const obj = this.findObjectByKey(data, this.pageRoute);
        console.log('Found object:', obj);
        if (obj) {
          this.route = obj ? obj.parent.route : '';
        }
      }
    });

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

  private updatePageTitle(): void {
    const root = this.router.routerState.snapshot.root;
    const params = this.getAllParams(root);
    console.log('Params:', params);
    if (params['id']) {
      this.pageRoute = params['id'];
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

  onItemSelected(navItem: any): void {
    this.route = navItem?.route;
    if (navItem?.screenType) {
      const obj = this.navItems.find(item => item.route === navItem.route);
      this.router.navigate(['dashboard', navItem.screenType, obj.children[0].route]);
    } else {
      this.router.navigate(['dashboard']);
    }
  }

  getIcon(navItem: any): string {
    if (navItem.route == 'master') {
      return 'dataset';
    }

    // Default icon if none is provided
    return 'data_object';
  }

  ngOnDestroy(): void {
    this.routerSubscription?.unsubscribe();
  }


}