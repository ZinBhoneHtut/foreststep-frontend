import { Component, inject } from '@angular/core';
import { CommonModule, AsyncPipe } from '@angular/common';
import { HomeComponent } from '../home/home.component';
import { UserHomeComponent } from './user-home.component';
import { ViewModeService } from '../../layout/view-mode.service';
import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-home-router',
  standalone: true,
  imports: [CommonModule, AsyncPipe, HomeComponent, UserHomeComponent],
  template: `
    <app-home *ngIf="(viewMode.viewMode$ | async) === 'admin' && (auth.isAdmin$ | async)"></app-home>
    <app-user-home *ngIf="(viewMode.viewMode$ | async) === 'user' || !(auth.isAdmin$ | async)"></app-user-home>
  `,
})
export class HomeRouterComponent {
  viewMode = inject(ViewModeService);
  auth = inject(AuthService);
}
