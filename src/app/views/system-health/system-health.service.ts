import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { SystemHealth } from './system-health.model';

@Injectable({ providedIn: 'root' })
export class SystemHealthService {
  private api = inject(ApiService);

  getHealth(): Observable<SystemHealth> {
    return this.api.get<SystemHealth>('/api/admin/system/health');
  }
}
