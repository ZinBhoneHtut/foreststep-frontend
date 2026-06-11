import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class LayoutService {
  private _sidebarOpen = new BehaviorSubject<boolean>(true);
  sidebarOpen$ = this._sidebarOpen.asObservable();

  private _mobileOpen = new BehaviorSubject<boolean>(false);
  mobileOpen$ = this._mobileOpen.asObservable();

  toggleSidebar(): void {
    const next = !this._sidebarOpen.value;
    this._sidebarOpen.next(next);
  }

  setSidebarOpen(open: boolean): void {
    this._sidebarOpen.next(open);
  }

  toggleMobile(): void {
    const next = !this._mobileOpen.value;
    this._mobileOpen.next(next);
  }

  setMobileOpen(open: boolean): void {
    this._mobileOpen.next(open);
  }

  closeMobile(): void {
    this._mobileOpen.next(false);
  }
}
