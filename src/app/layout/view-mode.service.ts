import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ViewMode = 'admin' | 'user';

const STORAGE_KEY = 'viewMode';

@Injectable({ providedIn: 'root' })
export class ViewModeService {
  private _mode = new BehaviorSubject<ViewMode>(this.loadInitial());
  viewMode$ = this._mode.asObservable();

  get current(): ViewMode {
    return this._mode.value;
  }

  setMode(mode: ViewMode): void {
    this._mode.next(mode);
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      /* localStorage may be unavailable */
    }
  }

  toggle(): void {
    this.setMode(this._mode.value === 'admin' ? 'user' : 'admin');
  }

  private loadInitial(): ViewMode {
    try {
      const stored = localStorage.getItem(STORAGE_KEY) as ViewMode | null;
      if (stored === 'admin' || stored === 'user') {
        return stored;
      }
    } catch {
      /* ignore */
    }
    return 'admin';
  }
}
