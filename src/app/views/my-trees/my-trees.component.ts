import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule } from '@ngx-translate/core';
import { TreeService } from '../trees/tree.service';
import { Tree } from '../trees/tree.model';
import { resolveImageUrl } from '../../shared/utils/image-url';

type SortBy = 'dateDesc' | 'dateAsc' | 'speciesAsc' | 'healthDesc';

@Component({
  selector: 'app-my-trees',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatTooltipModule,
    TranslateModule,
  ],
  templateUrl: './my-trees.component.html',
  styleUrls: ['./my-trees.component.scss'],
})
export class MyTreesComponent implements OnInit {
  private treeService = inject(TreeService);
  private router = inject(Router);

  trees: Tree[] = [];
  loading = false;
  error: string | null = null;
  resolveImageUrl = resolveImageUrl;

  /* Filters */
  searchText = '';
  filterHealth = 'ALL';
  filterStatus = 'ALL';
  sortBy: SortBy = 'dateDesc';

  readonly healthOptions = ['ALL', 'EXCELLENT', 'GOOD', 'FAIR', 'POOR', 'CRITICAL'];
  readonly statusOptions = ['ALL', 'PLANTED', 'GROWING', 'MATURE', 'NEEDS_CARE', 'REMOVED'];
  readonly sortOptions: SortBy[] = ['dateDesc', 'dateAsc', 'speciesAsc', 'healthDesc'];

  ngOnInit(): void {
    this.loadTrees();
  }

  loadTrees(): void {
    this.loading = true;
    this.error = null;
    this.treeService.getMyTrees().subscribe({
      next: (res) => {
        this.trees = res ?? [];
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.message || 'Failed to load trees';
        this.loading = false;
      },
    });
  }

  get filteredTrees(): Tree[] {
    let list = [...this.trees];

    const q = this.searchText.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (t) =>
          (t.speciesName || '').toLowerCase().includes(q) ||
          (t.registrationNumber || '').toLowerCase().includes(q) ||
          (t.location || '').toLowerCase().includes(q)
      );
    }

    if (this.filterHealth !== 'ALL') {
      list = list.filter((t) => t.healthStatus === this.filterHealth);
    }

    if (this.filterStatus !== 'ALL') {
      list = list.filter((t) => t.status === this.filterStatus);
    }

    switch (this.sortBy) {
      case 'dateDesc':
        list.sort((a, b) => this.ts(b) - this.ts(a));
        break;
      case 'dateAsc':
        list.sort((a, b) => this.ts(a) - this.ts(b));
        break;
      case 'speciesAsc':
        list.sort((a, b) =>
          (a.speciesName || '').localeCompare(b.speciesName || '')
        );
        break;
      case 'healthDesc':
        list.sort((a, b) => this.healthRank(b.healthStatus) - this.healthRank(a.healthStatus));
        break;
    }

    return list;
  }

  get summaryStats() {
    const total = this.trees.length;
    const healthy = this.trees.filter(
      (t) => t.healthStatus === 'EXCELLENT' || t.healthStatus === 'GOOD'
    ).length;
    const needsCare = this.trees.filter(
      (t) =>
        t.healthStatus === 'FAIR' ||
        t.healthStatus === 'POOR' ||
        t.healthStatus === 'CRITICAL' ||
        t.status === 'NEEDS_CARE'
    ).length;
    const species = new Set(this.trees.map((t) => t.speciesName).filter(Boolean)).size;
    return { total, healthy, needsCare, species };
  }

  clearFilters(): void {
    this.searchText = '';
    this.filterHealth = 'ALL';
    this.filterStatus = 'ALL';
    this.sortBy = 'dateDesc';
  }

  hasActiveFilters(): boolean {
    return this.searchText !== '' || this.filterHealth !== 'ALL' || this.filterStatus !== 'ALL' || this.sortBy !== 'dateDesc';
  }

  goToDetail(id: number): void {
    this.router.navigate(['/app/my-trees', id]);
  }

  healthClass(status: string): string {
    switch (status) {
      case 'EXCELLENT':
      case 'GOOD':
        return 'health-good';
      case 'FAIR':
      case 'POOR':
        return 'health-warning';
      case 'CRITICAL':
        return 'health-critical';
      default:
        return 'health-unknown';
    }
  }

  statusClass(status: string): string {
    switch (status) {
      case 'PLANTED':
        return 'status-planted';
      case 'GROWING':
        return 'status-growing';
      case 'MATURE':
        return 'status-mature';
      case 'NEEDS_CARE':
        return 'status-needs-care';
      case 'REMOVED':
        return 'status-removed';
      default:
        return 'status-unknown';
    }
  }

  healthColor(status: string): string {
    const map: Record<string, string> = {
      EXCELLENT: 'linear-gradient(135deg, #16a34a, #4ade80)',
      GOOD: 'linear-gradient(135deg, #2E7D32, #66BB6A)',
      FAIR: 'linear-gradient(135deg, #d97706, #fbbf24)',
      POOR: 'linear-gradient(135deg, #ea580c, #fb923c)',
      CRITICAL: 'linear-gradient(135deg, #dc2626, #f87171)',
    };
    return map[status] || 'linear-gradient(135deg, #9ca3af, #d1d5db)';
  }

  healthRank(status: string): number {
    const rank: Record<string, number> = {
      EXCELLENT: 5,
      GOOD: 4,
      FAIR: 3,
      POOR: 2,
      CRITICAL: 1,
    };
    return rank[status] || 0;
  }

  toLowerCase(str: string): string {
    return str?.toLocaleLowerCase() ?? '';
  }

  treeAge(t: Tree): string {
    if (!t.plantedDate) return '';
    const planted = new Date(t.plantedDate);
    const now = new Date();
    const diffMs = now.getTime() - planted.getTime();
    const years = Math.floor(diffMs / (1000 * 60 * 60 * 24 * 365));
    const months = Math.floor(diffMs / (1000 * 60 * 60 * 24 * 30));
    if (years > 0) return `${years}y`;
    if (months > 0) return `${months}m`;
    return 'New';
  }

  private ts(t: Tree): number {
    return new Date(t.createdAt || t.plantedDate || '').getTime() || 0;
  }
}
