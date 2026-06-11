import { Component, inject, HostListener } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth/auth.service';
import { TranslateModule } from '@ngx-translate/core';
import { LayoutService } from './layout.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-user-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, TranslateModule],
  templateUrl: './user-sidebar.component.html',
  styleUrls: ['./user-sidebar.component.scss'],
})
export class UserSidebarComponent {
  auth = inject(AuthService);
  layout = inject(LayoutService);
  router = inject(Router);

  collapsed = false;
  mobileOpen = false;

  private subs: Subscription[] = [];

  constructor() {
    this.subs.push(
      this.layout.sidebarOpen$.subscribe((open) => {
        this.collapsed = !open;
      })
    );
    this.subs.push(
      this.layout.mobileOpen$.subscribe((open) => {
        this.mobileOpen = open;
      })
    );
  }

  onBackdropClick(): void {
    this.layout.closeMobile();
  }

  onNavClick(): void {
    if (window.innerWidth <= 959) {
      this.layout.closeMobile();
    }
  }

  @HostListener('window:resize')
  onResize(): void {
    if (window.innerWidth > 959) {
      this.layout.closeMobile();
    }
  }
}
