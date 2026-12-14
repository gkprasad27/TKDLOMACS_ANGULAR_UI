import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-main-sidebar',
  standalone: true,
  templateUrl: './main-sidebar.component.html',
  styleUrls: ['./main-sidebar.component.scss'],
  imports: [
    RouterModule,
    MatIconModule,
    MatListModule,
    MatButtonModule
  ]
})
export class MainSidebarComponent {}