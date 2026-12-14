
import {
  Component,
  HostBinding,
  Input,
  OnInit,
  OnDestroy
} from '@angular/core';

import { Subscription } from 'rxjs';
import { SharedImportModule } from 'src/app/shared/shared-import';
import { TranslateModule } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { CommonService } from '../../services/common.service';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
  standalone: true,
  imports: [
    SharedImportModule,
    TranslateModule
  ]
})
export class SidebarComponent implements OnInit, OnDestroy {

  expanded = false;

  @HostBinding('attr.aria-expanded')
  ariaExpanded = this.expanded;

  @Input() item: any;
  @Input() depth = 0;

  private urlSubscription?: Subscription;

  constructor(
    public commonService: CommonService,
    public router: Router
  ) {}

  ngOnInit(): void {
    this.urlSubscription = this.commonService.currentUrl.subscribe(
      (url: string) => {
        if (this.item?.route && url) {
          this.expanded = url.indexOf(`/${this.item.route}`) === 0;
          this.ariaExpanded = this.expanded;
        }
      }
    );
  }

  onItemSelected(item: any): void {

    if (!this.commonService.checkNullOrUndefined(item.children)) {
      this.commonService.parentItem = item.route;
    }

    if (!item.children || !item.children.length) {
      this.router.navigate([
        'dashboard',
        item.screenType,
        item.route
      ]);

      this.commonService.toggleSidebar();
      return;
    }

    this.expanded = !this.expanded;
    this.ariaExpanded = this.expanded;
  }

  ngOnDestroy(): void {
    this.urlSubscription?.unsubscribe();
  }
}
