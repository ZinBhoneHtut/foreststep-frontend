import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule } from '@ngx-translate/core';
import { TreeService } from './tree.service';
import { TreeActivity } from './tree.model';
import { MatSnackBar } from '@angular/material/snack-bar';
import {
  TreeActivityFormComponent,
  ActivityFormData,
} from './tree-activity-form.component';

export interface ActivityLogData {
  treeId: number;
  treeName: string;
}

@Component({
  selector: 'app-tree-activity-log',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    TranslateModule,
  ],
  templateUrl: './tree-activity-log.component.html',
  styleUrls: ['./tree-activity-log.component.scss'],
})
export class TreeActivityLogComponent implements OnInit {
  private dialogRef = inject(MatDialogRef<TreeActivityLogComponent>);
  private data: ActivityLogData = inject(MAT_DIALOG_DATA);
  private treeService = inject(TreeService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  activities: TreeActivity[] = [];
  loading = true;

  readonly activityTypes = [
    { value: 'WATERING', label: 'Watering', icon: 'water_drop', color: '#0288d1' },
    { value: 'PRUNING', label: 'Pruning', icon: 'content_cut', color: '#f59e0b' },
    { value: 'FERTILIZING', label: 'Fertilizing', icon: 'science', color: '#7c3aed' },
    { value: 'INSPECTION', label: 'Inspection', icon: 'search', color: '#2E7D32' },
    { value: 'PEST_CONTROL', label: 'Pest Control', icon: 'bug_report', color: '#dc2626' },
    { value: 'MULCHING', label: 'Mulching', icon: 'layers', color: '#795548' },
    { value: 'STAKING', label: 'Staking', icon: 'push_pin', color: '#6b7280' },
    { value: 'TRANSPLANTING', label: 'Transplanting', icon: 'swap_horiz', color: '#0891b2' },
    { value: 'OTHER', label: 'Other', icon: 'more_horiz', color: '#9ca3af' },
  ];

  get treeId(): number {
    return this.data.treeId;
  }

  get treeName(): string {
    return this.data.treeName;
  }

  ngOnInit(): void {
    this.load();
  }

  private load(): void {
    this.loading = true;
    this.treeService.getActivities(this.treeId).subscribe({
      next: (res) => {
        this.activities = res ?? [];
        this.loading = false;
      },
      error: () => {
        this.activities = [];
        this.loading = false;
      },
    });
  }

  sortedActivities(): TreeActivity[] {
    return [...this.activities].sort((a, b) => {
      const ad = new Date(a.performedDate || '').getTime() || 0;
      const bd = new Date(b.performedDate || '').getTime() || 0;
      return bd - ad;
    });
  }

  getMeta(type: string) {
    return this.activityTypes.find((t) => t.value === type) || this.activityTypes[this.activityTypes.length - 1];
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  openForm(activity?: TreeActivity): void {
    const data: ActivityFormData = { treeId: this.treeId, activity };
    const ref = this.dialog.open(TreeActivityFormComponent, {
      data,
      width: '480px',
      maxWidth: '90vw',
    });
    ref.afterClosed().subscribe((result?: TreeActivity) => {
      if (result) this.load();
    });
  }

  deleteActivity(activity: TreeActivity): void {
    if (!activity.id) return;
    if (!confirm('Delete this activity record?')) return;
    this.treeService.deleteActivity(activity.id).subscribe({
      next: () => {
        this.snack.open('Activity deleted', 'Close', { duration: 2000 });
        this.load();
      },
      error: (err) => {
        this.snack.open(err?.message || 'Failed to delete activity', 'Close', { duration: 3000 });
      },
    });
  }

  close(): void {
    this.dialogRef.close();
  }
}
