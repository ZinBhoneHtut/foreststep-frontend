import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { TreeService } from './tree.service';
import { TreeActivity } from './tree.model';
import { MatSnackBar } from '@angular/material/snack-bar';

export interface ActivityFormData {
  treeId: number;
  activity?: TreeActivity;
}

@Component({
  selector: 'app-tree-activity-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatIconModule,
    TranslateModule,
  ],
  schemas: [
    CUSTOM_ELEMENTS_SCHEMA
  ],
  templateUrl: './tree-activity-form.component.html',
  styleUrls: ['./tree-activity-form.component.scss'],
})
export class TreeActivityFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private treeService = inject(TreeService);
  private dialogRef = inject(MatDialogRef<TreeActivityFormComponent>);
  private snack = inject(MatSnackBar);
  private data: ActivityFormData = inject(MAT_DIALOG_DATA);

  form!: FormGroup;
  loading = false;
  editMode = false;
  activityId?: number;

  readonly activityTypes = [
    { value: 'WATERING', label: 'Watering' },
    { value: 'PRUNING', label: 'Pruning' },
    { value: 'FERTILIZING', label: 'Fertilizing' },
    { value: 'INSPECTION', label: 'Inspection' },
    { value: 'PEST_CONTROL', label: 'Pest Control' },
    { value: 'MULCHING', label: 'Mulching' },
    { value: 'STAKING', label: 'Staking' },
    { value: 'TRANSPLANTING', label: 'Transplanting' },
    { value: 'OTHER', label: 'Other' },
  ];

  ngOnInit(): void {
    this.editMode = !!this.data.activity;
    this.activityId = this.data.activity?.id;

    this.form = this.fb.group({
      activityType: [this.data.activity?.activityType || '', Validators.required],
      performedDate: [this.data.activity?.performedDate ? new Date(this.data.activity.performedDate) : new Date(), Validators.required],
      notes: [this.data.activity?.notes || ''],
      performedBy: [this.data.activity?.performedBy || ''],
    });
  }

  save(): void {
    if (this.form.invalid) return;
    this.loading = true;

    const raw = this.form.value;
    const body: Record<string, unknown> = {
      treeId: this.data.treeId,
      activityType: raw.activityType,
      performedDate: this.formatDate(raw.performedDate),
      notes: raw.notes || null,
      performedBy: raw.performedBy || null,
    };

    const obs = this.editMode && this.activityId
      ? this.treeService.updateActivity(this.activityId, body)
      : this.treeService.createActivity(body);

    obs.subscribe({
      next: (activity) => {
        this.snack.open(this.editMode ? 'Activity updated' : 'Activity recorded', 'Close', { duration: 2000 });
        this.dialogRef.close(activity);
      },
      error: (err) => {
        this.snack.open(err?.message || 'Failed to save activity', 'Close', { duration: 3000 });
        this.loading = false;
      },
    });
  }

  cancel(): void {
    this.dialogRef.close();
  }

  private formatDate(date: Date | string | null): string | null {
    if (!date) return null;
    const d = typeof date === 'string' ? new Date(date) : date;
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
