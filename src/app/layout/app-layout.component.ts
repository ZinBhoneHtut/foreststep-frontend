import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from './sidebar.component';
import { UserSidebarComponent } from './user-sidebar.component';
import { NavbarComponent } from './navbar.component';
import { CommonModule, AsyncPipe } from '@angular/common';
import { LayoutService } from './layout.service';
import { ViewModeService } from './view-mode.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    CommonModule,
    AsyncPipe,
    RouterOutlet,
    SidebarComponent,
    UserSidebarComponent,
    NavbarComponent,
  ],
  templateUrl: './app-layout.component.html',
  styleUrls: ['./app-layout.component.scss'],
})
export class AppLayoutComponent implements OnInit {
  private layoutService = inject(LayoutService);
  viewMode = inject(ViewModeService);

  collapsed = false;
  mobileOpen = false;

  ngOnInit() {
    this.layoutService.sidebarOpen$.subscribe((open) => {
      this.collapsed = !open;
    });
    this.layoutService.mobileOpen$.subscribe((open) => {
      this.mobileOpen = open;
    });
  }
}
