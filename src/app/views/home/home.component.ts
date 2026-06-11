import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { DashboardService, DashboardStats } from './dashboard.service';
import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    MatButtonModule,
    TranslateModule,
  ],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent implements OnInit {
  private dashboardService = inject(DashboardService);
  private router = inject(Router);
  private auth = inject(AuthService);

  isSystemAdmin = this.auth.isSystemAdmin;

  stats: DashboardStats | null = null;
  loading = true;
  error: string | null = null;

  ngOnInit(): void {
    this.loadStats();
  }

  private loadStats(): void {
    this.loading = true;
    this.error = null;
    this.dashboardService.getStats().subscribe({
      next: (data) => {
        this.stats = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.message || 'Failed to load dashboard data';
        this.loading = false;
      },
    });
  }

  retry(): void {
    this.loadStats();
  }

  goTo(path: string): void {
    this.router.navigate([path]);
  }

  healthPercent(type: 'healthy' | 'warning' | 'critical'): number {
    if (!this.stats) return 0;
    const total = this.stats.totalTrees || 1;
    const value =
      type === 'healthy'
        ? this.stats.healthyTrees
        : type === 'warning'
          ? this.stats.warningTrees
          : this.stats.criticalTrees;
    return Math.round((value / total) * 100);
  }

  statusPercent(type: 'planted' | 'growing' | 'mature' | 'needsCare' | 'removed'): number {
    if (!this.stats) return 0;
    const total = this.stats.totalTrees || 1;
    const value =
      type === 'planted'
        ? this.stats.plantedTrees
        : type === 'growing'
          ? this.stats.growingTrees
          : type === 'mature'
            ? this.stats.matureTrees
            : type === 'needsCare'
              ? this.stats.needsCareTrees
              : this.stats.removedTrees;
    return Math.round((value / total) * 100);
  }

  getStatCards(): StatCard[] {
    return [
      { key: 'trees', label: 'treesPage.title', icon: 'park', value: this.stats?.totalTrees ?? 0, color: '#2E7D32', path: '/app/trees' },
      { key: 'species', label: 'speciesPage.title', icon: 'science', value: this.stats?.totalSpecies ?? 0, color: '#6B21A8', path: '/app/species' },
      { key: 'users', label: 'usersPage.title', icon: 'people', value: this.stats?.totalUsers ?? 0, color: '#0369A1', path: '/app/users' },
      { key: 'roles', label: 'rolesPage.title', icon: 'shield', value: this.stats?.totalRoles ?? 0, color: '#B45309', path: '/app/roles' },
      { key: 'images', label: 'dashboard.totalImages', icon: 'photo_library', value: this.stats?.totalImages ?? 0, color: '#BE185D', path: '/app/trees' },
      { key: 'activities', label: 'dashboard.totalActivities', icon: 'assignment_turned_in', value: this.stats?.totalActivities ?? 0, color: '#0F766E', path: '/app/trees' },
    ];
  }

  getQuickActions(): QuickAction[] {
    const actions: QuickAction[] = [
      { label: 'dashboard.addTree', icon: 'add', path: '/app/trees/new', color: '#2E7D32' },
      { label: 'dashboard.addSpecies', icon: 'science', path: '/app/species/new', color: '#6B21A8' },
    ];
    if (this.isSystemAdmin) {
      actions.push(
        { label: 'dashboard.addUser', icon: 'person_add', path: '/app/users/new', color: '#0369A1' },
        { label: 'dashboard.addRole', icon: 'shield', path: '/app/roles/new', color: '#B45309' },
      );
    }
    return actions;
  }

  getRoleEntries(): { name: string; count: number }[] {
    if (!this.stats?.usersByRole) return [];
    return Object.entries(this.stats.usersByRole).map(([name, count]) => ({ name, count }));
  }
}

interface StatCard {
  key: string;
  label: string;
  icon: string;
  value: number;
  color: string;
  path: string;
}

interface QuickAction {
  label: string;
  icon: string;
  path: string;
  color: string;
}
