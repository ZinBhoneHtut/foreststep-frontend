import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TreeService } from '../trees/tree.service';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../auth/auth.service';
import { Tree } from '../trees/tree.model';
import { resolveImageUrl } from '../../shared/utils/image-url';
import {
  TreeImageLightboxComponent,
  LightboxData,
} from '../trees/tree-image-lightbox.component';

interface UserMe {
  id: number;
  username: string;
  fullName?: string;
  email?: string;
  createdAt?: string;
}

interface ActivityEvent {
  date: string;
  icon: 'register' | 'update';
  treeId: number;
  i18nKey: string;
  i18nArg: string;
}

interface HealthBar {
  label: string;
  count: number;
  percent: number;
  color: string;
}

@Component({
  selector: 'app-user-home',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    TranslateModule,
  ],
  templateUrl: './user-home.component.html',
  styleUrls: ['./user-home.component.scss'],
})
export class UserHomeComponent implements OnInit {
  private treeService = inject(TreeService);
  private api = inject(ApiService);
  private dialog = inject(MatDialog);
  private auth = inject(AuthService);
  private router = inject(Router);
  private translate = inject(TranslateService);

  loading = true;
  trees: Tree[] = [];
  me: UserMe | null = null;

  readonly ringCircumference = 2 * Math.PI * 27;

  resolveImageUrl = resolveImageUrl;

  ngOnInit(): void {
    this.api.get<UserMe>('/api/user/me').subscribe({
      next: (res) => (this.me = res),
      error: () => (this.me = null),
    });

    this.treeService.getMyTrees().subscribe({
      next: (res) => {
        this.trees = res ?? [];
        this.loading = false;
      },
      error: () => {
        this.trees = [];
        this.loading = false;
      },
    });
  }

  get currentDate(): string {
    const locale = this.translate.currentLang === 'my' ? 'my-MM' : 'en-US';
    return new Date().toLocaleDateString(locale, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  get maxRingValue(): number {
    return Math.max(this.stats.total, 1);
  }

  ringOffset(value: number, max: number): number {
    const pct = Math.min(value / max, 1);
    return this.ringCircumference * (1 - pct);
  }

  get stats() {
    const total = this.trees.length;
    const healthy = this.trees.filter((t) =>
      t.healthStatus === 'EXCELLENT' || t.healthStatus === 'GOOD'
    ).length;
    const needsCare = this.trees.filter((t) =>
      t.healthStatus === 'FAIR' ||
      t.healthStatus === 'POOR' ||
      t.healthStatus === 'CRITICAL' ||
      t.status === 'NEEDS_CARE'
    ).length;
    return { total, healthy, needsCare };
  }

  get uniqueSpecies(): string[] {
    const set = new Set<string>();
    for (const t of this.trees) {
      const name = t.speciesName || t.treeSpecies?.commonName || t.treeSpecies?.scientificName;
      if (name) set.add(name);
    }
    return Array.from(set).sort();
  }

  get uniqueSpeciesCount(): number {
    return this.uniqueSpecies.length;
  }

  get healthBreakdown(): HealthBar[] {
    const counts: Record<string, number> = {};
    for (const t of this.trees) {
      counts[t.healthStatus] = (counts[t.healthStatus] || 0) + 1;
    }
    const total = this.trees.length || 1;
    const colors: Record<string, string> = {
      EXCELLENT: '#16a34a',
      GOOD: '#66BB6A',
      FAIR: '#F59E0B',
      POOR: '#f97316',
      CRITICAL: '#dc2626',
    };
    const order = ['EXCELLENT', 'GOOD', 'FAIR', 'POOR', 'CRITICAL'];
    return order
      .filter((k) => counts[k])
      .map((k) => ({
        label: this.translate.instant('treesPage.healthStatuses.' + k.toLowerCase()),
        count: counts[k],
        percent: (counts[k] / total) * 100,
        color: colors[k] || '#9ca3af',
      }));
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

  treeAge(t: Tree): string {
    if (!t.plantedDate) return '';
    const planted = new Date(t.plantedDate);
    const now = new Date();
    const diffMs = now.getTime() - planted.getTime();
    const years = Math.floor(diffMs / (1000 * 60 * 60 * 24 * 365));
    const months = Math.floor(diffMs / (1000 * 60 * 60 * 24 * 30));
    if (years > 0) {
      return this.translate.instant('userHome.ageYears', { count: years });
    }
    if (months > 0) {
      return this.translate.instant('userHome.ageMonths', { count: months });
    }
    return this.translate.instant('userHome.ageNew');
  }

  get displayName(): string {
    return this.me?.fullName || this.auth.fullName || this.auth.username || 'Friend';
  }

  /** Up to 6 trees, sorted by createdAt/updatedAt desc. */
  get latestTrees(): Tree[] {
    return [...this.trees]
      .sort((a, b) => {
        const ad = this.treeTimestamp(a);
        const bd = this.treeTimestamp(b);
        return bd - ad;
      })
      .slice(0, 6);
  }

  get activity(): ActivityEvent[] {
    const events: ActivityEvent[] = [];
    for (const t of this.trees) {
      const species =
        t.speciesName ||
        t.treeSpecies?.commonName ||
        t.treeSpecies?.scientificName ||
        ('common.unknown' as const);
      if (t.createdAt) {
        events.push({
          date: t.createdAt,
          icon: 'register',
          treeId: t.id,
          i18nKey: 'userHome.treeRegistered',
          i18nArg: species,
        });
      }
      if (t.updatedAt && t.createdAt && t.updatedAt !== t.createdAt) {
        const status = t.healthStatus
          ? ('healthStatus.' + t.healthStatus.toLowerCase())
          : '';
        events.push({
          date: t.updatedAt,
          icon: 'update',
          treeId: t.id,
          i18nKey: 'userHome.treeUpdated',
          i18nArg: status,
        });
      }
    }
    return events.sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 8);
  }

  private treeTimestamp(t: Tree): number {
    return new Date(t.updatedAt || t.createdAt || '').getTime() || 0;
  }

  primaryImage(t: Tree): string | null {
    if (t.imageUrl) return t.imageUrl;
    if (t.images?.length) return t.images[0].url;
    return null;
  }

  treeImages(t: Tree): string[] {
    const list: string[] = [];
    if (t.imageUrl) list.push(t.imageUrl);
    if (t.images?.length) {
      for (const img of t.images) {
        if (img.url && !list.includes(img.url)) list.push(img.url);
      }
    }
    return list;
  }

  openLightbox(t: Tree, event: MouseEvent): void {
    event.stopPropagation();
    const images = this.treeImages(t);
    if (images.length === 0) return;
    const data: LightboxData = { images, startIndex: 0 };
    this.dialog.open(TreeImageLightboxComponent, {
      data,
      panelClass: 'lightbox-dialog-panel',
      backdropClass: 'lightbox-dialog-backdrop',
    });
  }

  goToTree(id: number): void {
    this.router.navigate(['/app/my-trees', id]);
  }

  goToAllTrees(): void {
    this.router.navigate(['/app/my-trees']);
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  formatLabel(event: ActivityEvent): string {
    const arg = event.i18nArg;
    let displayArg = arg;
    if (arg && arg.includes('.')) {
      displayArg = this.translate.instant(arg);
    }
    return this.translate.instant(event.i18nKey, { species: displayArg, status: displayArg });
  }

  trackById(_idx: number, t: Tree): number {
    return t.id;
  }

  trackByDate(_idx: number, ev: ActivityEvent): string {
    return ev.date + ':' + ev.treeId + ':' + ev.icon;
  }
}
