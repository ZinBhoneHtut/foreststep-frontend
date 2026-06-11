import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';

export interface DashboardStats {
  totalTrees: number;
  totalSpecies: number;
  totalUsers: number;
  totalRoles: number;
  totalImages: number;
  totalActivities: number;

  healthyTrees: number;
  warningTrees: number;
  criticalTrees: number;

  plantedTrees: number;
  growingTrees: number;
  matureTrees: number;
  needsCareTrees: number;
  removedTrees: number;

  usersByRole: Record<string, number>;
  activeUsers: number;
  inactiveUsers: number;

  treesAddedThisMonth: number;
  treesAddedThisYear: number;
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private api = inject(ApiService);

  getStats(): Observable<DashboardStats> {
    return this.api.get<DashboardStats>('/api/admin/dashboard/stats');
  }
}
