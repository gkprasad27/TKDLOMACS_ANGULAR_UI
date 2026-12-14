import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SubSidebarComponent } from '../sub-sidebar/sub-sidebar.component';

@Component({
  selector: 'app-self-service-layout',
  standalone: true,
  templateUrl: './self-service-layout.component.html',
  styleUrls: ['./self-service-layout.component.scss'],
  imports: [
    RouterOutlet,
    SubSidebarComponent
  ]
})
export class SelfServiceLayoutComponent {

  subSidebarCollapsed = false;
  onMenuToggle(): void {
    // Handle the menu toggle event here if needed
    this.subSidebarCollapsed = !this.subSidebarCollapsed;
  }
}