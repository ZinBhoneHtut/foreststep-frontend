import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { TreeService } from './tree.service';
import { AuthService } from '../../auth/auth.service';
import { ConfigService } from '../../core/services/config.service';
import { Tree, TreeImage, TreeActivity } from './tree.model';
import { resolveImageUrl } from '../../shared/utils/image-url';
import {
  TreeImageLightboxComponent,
  LightboxData,
} from './tree-image-lightbox.component';

@Component({
  selector: 'app-tree-detail',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDialogModule,
    MatProgressSpinnerModule,
    MatDividerModule,
    MatTooltipModule,
    TranslateModule,
  ],
  templateUrl: './tree-detail.component.html',
  styleUrls: ['./tree-detail.component.scss'],
})
export class TreeDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private treeService = inject(TreeService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);
  private auth = inject(AuthService);
  private config = inject(ConfigService);
  router = inject(Router);

  tree: Tree | null = null;
  activities: TreeActivity[] = [];
  loading = true;
  notFound = false;
  treeId?: number;
  loadingActivities = false;

  /** All image URLs in display order: primary first, then gallery. */
  get images(): string[] {
    if (!this.tree) return [];
    const list: string[] = [];
    if (this.tree.imageUrl) list.push(this.tree.imageUrl);
    if (this.tree.images?.length) {
      for (const img of this.tree.images) {
        if (img.url && !list.includes(img.url)) list.push(img.url);
      }
    }
    return list;
  }

  get primaryImage(): string | null {
    return this.images[0] ?? null;
  }

  get hasGallery(): boolean {
    return this.images.length > 1;
  }

  get totalImages(): number {
    return this.images.length;
  }

  get imageSizeInfo(): string {
    if (!this.tree?.images?.length) return '';
    const totalBytes = this.tree.images.reduce((sum, img) => sum + (img.fileSize || 0), 0);
    if (totalBytes === 0) return '';
    const mb = (totalBytes / (1024 * 1024)).toFixed(1);
    return `${this.tree.images.length} photos · ${mb} MB total`;
  }

  /** Photos sorted chronologically for the growth timeline (oldest first). */
  get progressPhotos(): TreeImage[] {
    if (!this.tree?.images?.length) return [];
    const list = [...this.tree.images].filter((img) => img.url);
    list.sort((a, b) => {
      const at = new Date(a.createdAt || '').getTime() || 0;
      const bt = new Date(b.createdAt || '').getTime() || 0;
      return at - bt;
    });
    return list;
  }

  get hasProgressPhotos(): boolean {
    return this.progressPhotos.length > 0;
  }

  /** Maps a TreeImage to its index in the lightbox images array. */
  lightboxIndexForPhoto(photo: TreeImage): number {
    const idx = this.images.indexOf(photo.url);
    return idx >= 0 ? idx : 0;
  }

  /** Human-readable date for a photo. */
  photoDateLabel(photo: TreeImage): string {
    const d = photo.createdAt ? new Date(photo.createdAt) : null;
    if (!d) return 'Unknown date';
    return d.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  /** Generates contextual label like "3 months after planting" or "At registration". */
  photoContextLabel(photo: TreeImage): string {
    if (!this.tree) return '';
    const photoDate = photo.createdAt ? new Date(photo.createdAt) : null;
    const planted = this.tree.plantedDate ? new Date(this.tree.plantedDate) : null;
    const registered = this.tree.createdAt ? new Date(this.tree.createdAt) : null;

    if (!photoDate) return 'Progress photo';

    // Check if photo is close to registration date (within 1 day)
    if (registered && Math.abs(photoDate.getTime() - registered.getTime()) < 86400000) {
      return 'At registration';
    }

    // Check if photo is close to planted date (within 1 day)
    if (planted && Math.abs(photoDate.getTime() - planted.getTime()) < 86400000) {
      return 'At planting';
    }

    // Calculate relative time from planting
    if (planted && photoDate >= planted) {
      const diffMs = photoDate.getTime() - planted.getTime();
      const years = Math.floor(diffMs / (1000 * 60 * 60 * 24 * 365));
      const months = Math.floor(diffMs / (1000 * 60 * 60 * 24 * 30));
      if (years > 0) return `${years} year${years > 1 ? 's' : ''} after planting`;
      if (months > 0) return `${months} month${months > 1 ? 's' : ''} after planting`;
      const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      if (days > 0) return `${days} day${days > 1 ? 's' : ''} after planting`;
    }

    return 'Progress photo';
  }

  /** Dot color intensity based on photo position in timeline. */
  photoDotColor(index: number, total: number): string {
    if (total <= 1) return '#2E7D32';
    const ratio = index / (total - 1);
    // Interpolate from light green to dark green
    const r = Math.round(102 + (46 - 102) * ratio);
    const g = Math.round(187 + (125 - 187) * ratio);
    const b = Math.round(106 + (50 - 106) * ratio);
    return `rgb(${r}, ${g}, ${b})`;
  }

  /* ================================================================
     TRACKING & SYSTEM DATA
     ================================================================ */

  get quickStats() {
    const t = this.tree;
    if (!t) return null;
    const age = this.treeAge(t);
    const daysSinceUpdate = t.lastUpdated
      ? Math.floor((Date.now() - new Date(t.lastUpdated).getTime()) / 86400000)
      : null;
    const totalActivities = this.activities.length;
    const lastInspection = this.activities.find((a) => a.activityType === 'INSPECTION');
    const daysSinceInspection = lastInspection?.performedDate
      ? Math.floor((Date.now() - new Date(lastInspection.performedDate).getTime()) / 86400000)
      : null;
    return { age, daysSinceUpdate, totalActivities, daysSinceInspection };
  }

  get hasEnvironmentData(): boolean {
    const t = this.tree;
    return !!(t?.soilType || t?.sunlightExposure || t?.waterFrequency || t?.diameter || t?.canopyWidth);
  }

  get sortedActivities(): TreeActivity[] {
    return [...this.activities].sort((a, b) => {
      const ad = new Date(a.performedDate || '').getTime() || 0;
      const bd = new Date(b.performedDate || '').getTime() || 0;
      return bd - ad;
    });
  }

  get hasActivities(): boolean {
    return this.activities.length > 0;
  }

  get nextCareEstimate(): string | null {
    if (!this.tree) return null;
    const freq = this.tree.waterFrequency?.toLowerCase();
    if (!freq) return null;
    // Find last watering activity
    const lastWater = this.activities
      .filter((a) => a.activityType === 'WATERING')
      .sort((a, b) => (new Date(b.performedDate).getTime() || 0) - (new Date(a.performedDate).getTime() || 0))[0];
    if (!lastWater?.performedDate) return null;

    const last = new Date(lastWater.performedDate);
    let addDays = 7;
    if (freq.includes('daily')) addDays = 1;
    else if (freq.includes('weekly')) addDays = 7;
    else if (freq.includes('biweekly') || freq.includes('twice')) addDays = 14;
    else if (freq.includes('monthly')) addDays = 30;

    const next = new Date(last);
    next.setDate(next.getDate() + addDays);
    const daysUntil = Math.ceil((next.getTime() - Date.now()) / 86400000);
    if (daysUntil <= 0) return 'Overdue';
    if (daysUntil === 1) return 'Tomorrow';
    return `${daysUntil} days`;
  }

  activityIcon(type: string): string {
    const map: Record<string, string> = {
      WATERING: 'water_drop',
      PRUNING: 'content_cut',
      FERTILIZING: 'science',
      INSPECTION: 'search',
      PEST_CONTROL: 'bug_report',
      MULCHING: 'layers',
      STAKING: 'push_pin',
      TRANSPLANTING: 'swap_horiz',
      OTHER: 'more_horiz',
    };
    return map[type] || 'more_horiz';
  }

  activityLabel(type: string): string {
    const map: Record<string, string> = {
      WATERING: 'Watering',
      PRUNING: 'Pruning',
      FERTILIZING: 'Fertilizing',
      INSPECTION: 'Inspection',
      PEST_CONTROL: 'Pest Control',
      MULCHING: 'Mulching',
      STAKING: 'Staking',
      TRANSPLANTING: 'Transplanting',
      OTHER: 'Other',
    };
    return map[type] || type;
  }

  activityColor(type: string): string {
    const map: Record<string, string> = {
      WATERING: '#0288d1',
      PRUNING: '#f59e0b',
      FERTILIZING: '#7c3aed',
      INSPECTION: '#2E7D32',
      PEST_CONTROL: '#dc2626',
      MULCHING: '#795548',
      STAKING: '#6b7280',
      TRANSPLANTING: '#0891b2',
      OTHER: '#9ca3af',
    };
    return map[type] || '#9ca3af';
  }

  formatActivityDate(date: string): string {
    return new Date(date).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  resolveImageUrl = resolveImageUrl;
  isAdmin = false;

  ngOnInit(): void {
    this.isAdmin = this.auth.isAdmin;
    this.treeId = Number(this.route.snapshot.paramMap.get('id'));
    if (!this.treeId) {
      this.notFound = true;
      this.loading = false;
      return;
    }

    const obs = this.isAdmin
      ? this.treeService.getById(this.treeId)
      : this.treeService.getMyTreeById(this.treeId);

    obs.subscribe({
      next: (tree) => {
        this.tree = tree;
        this.loading = false;
        if (this.treeId) {
          this.loadActivities(this.treeId);
        }
      },
      error: () => {
        this.notFound = true;
        this.loading = false;
      },
    });
  }


  private loadActivities(treeId: number): void {
    this.loadingActivities = true;
    this.treeService.getActivities(treeId).subscribe({
      next: (res) => {
        this.activities = res ?? [];
        this.loadingActivities = false;
      },
      error: () => {
        this.activities = [];
        this.loadingActivities = false;
      },
    });
  }

  openLightbox(startIndex = 0): void {
    if (!this.images.length) return;
    const data: LightboxData = { images: this.images, startIndex };
    this.dialog.open(TreeImageLightboxComponent, {
      data,
      panelClass: 'lightbox-dialog-panel',
      backdropClass: 'lightbox-dialog-backdrop',
    });
  }

  goBack(): void {
    this.router.navigate([this.isAdmin ? '/app/trees' : '/app/my-trees']);
  }

  goEdit(): void {
    if (this.isAdmin && this.treeId) {
      this.router.navigate(['/app/trees/edit', this.treeId]);
    }
  }

  deleteTree(): void {
    if (!this.isAdmin || !this.treeId) return;
    if (!confirm('Are you sure you want to delete this tree? This action cannot be undone.')) return;
    this.treeService.delete(this.treeId).subscribe({
      next: () => {
        this.snack.open('Deleted', 'Close', { duration: 2000 });
        this.router.navigate(['/app/trees']);
      },
      error: (err) => {
        this.snack.open(err?.message || 'Failed to delete', 'Close', { duration: 3000 });
      },
    });
  }

  healthClass(status?: string): string {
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

  statusClass(status?: string): string {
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

  healthRank(status?: string): number {
    const rank: Record<string, number> = {
      EXCELLENT: 5,
      GOOD: 4,
      FAIR: 3,
      POOR: 2,
      CRITICAL: 1,
    };
    return rank[status || ''] || 0;
  }

  healthLabel(status?: string): string {
    const labels: Record<string, string> = {
      EXCELLENT: 'Excellent condition',
      GOOD: 'Good condition',
      FAIR: 'Fair condition — monitor closely',
      POOR: 'Poor condition — intervention needed',
      CRITICAL: 'Critical — urgent care required',
    };
    return labels[status || ''] || 'Unknown condition';
  }

  treeAge(t: Tree): string {
    if (!t.plantedDate) return '';
    const planted = new Date(t.plantedDate);
    const now = new Date();
    const diffMs = now.getTime() - planted.getTime();
    const years = Math.floor(diffMs / (1000 * 60 * 60 * 24 * 365));
    const months = Math.floor(diffMs / (1000 * 60 * 60 * 24 * 30));
    if (years > 0) return `${years} year${years > 1 ? 's' : ''}`;
    if (months > 0) return `${months} month${months > 1 ? 's' : ''}`;
    return 'Newly planted';
  }

  speciesLifespanDisplay(t: Tree): string {
    const lifespan = t.treeSpecies?.lifespan;
    if (!lifespan) return '';
    return `${lifespan} years`;
  }

  toLowerCase(str: string): string {
    return str?.toLocaleLowerCase() ?? '';
  }

  /** Builds a Google Static Maps image URL for the tree's location. */
  getMapUrl(): string | null {
    if (!this.tree || this.tree.latitude == null || this.tree.longitude == null) return null;
    const key = this.config.googleMapsApiKey;
    if (!key) return null;
    const lat = this.tree.latitude;
    const lng = this.tree.longitude;
    const size = '600x300';
    const zoom = '14';
    const marker = `color:red%7C${lat},${lng}`;
    return `https://maps.googleapis.com/maps/api/staticmap?center=${lat},${lng}&zoom=${zoom}&size=${size}&maptype=hybrid&markers=${marker}&key=${key}`;
  }

  /** Whether the map can be shown (coordinates + API key available). */
  get hasMap(): boolean {
    return !!this.getMapUrl();
  }

  /** External link to open this location in Google Maps. */
  getGoogleMapsLink(): string | null {
    if (!this.tree || this.tree.latitude == null || this.tree.longitude == null) return null;
    return `https://www.google.com/maps/search/?api=1&query=${this.tree.latitude},${this.tree.longitude}`;
  }
}
