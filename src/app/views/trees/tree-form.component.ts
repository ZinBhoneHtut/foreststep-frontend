import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule } from '@angular/common';
import { TreeService } from './tree.service';
import { ApiService } from '../../core/services/api.service';
import { resolveImageUrl } from '../../shared/utils/image-url';
import { Tree, TreeImage } from './tree.model';

interface SpeciesOption {
  id: number;
  name: string;
}

interface OwnerOption {
  id: number;
  fullName: string;
  username: string;
}

function formatLocalDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseLocalDate(dateStr: string | null): Date | null {
  if (!dateStr) return null;
  return new Date(dateStr + 'T00:00:00');
}

interface ExistingImage {
  id: number;
  url: string;
}

interface NewFile {
  file: File;
  preview: string;
}

@Component({
  selector: 'app-tree-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    TranslateModule,
  ],
  templateUrl: './tree-form.component.html',
  styleUrls: ['./tree-form.component.scss'],
})
export class TreeFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private treeService = inject(TreeService);
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  router = inject(Router);
  private snack = inject(MatSnackBar);

  isEdit = false;
  treeId?: number;
  saving = false;
  speciesList: SpeciesOption[] = [];
  ownerList: OwnerOption[] = [];
  treeData?: Tree;

  existingImages: ExistingImage[] = [];
  newFiles: NewFile[] = [];
  removedImageIds: number[] = [];

  form = this.fb.group({
    speciesId: [null as number | null, Validators.required],
    ownerId: [null as number | null, Validators.required],
    latitude: [0, Validators.required],
    longitude: [0, Validators.required],
    plantedDate: [null as Date | null, Validators.required],
    status: ['PLANTED' as 'PLANTED' | 'GROWING' | 'MATURE' | 'NEEDS_CARE' | 'REMOVED', Validators.required],
    healthStatus: ['GOOD' as 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR' | 'CRITICAL', Validators.required],
    description: [''],
  });

  get hasAnyImages(): boolean {
    return this.existingImages.length > 0 || this.newFiles.length > 0;
  }

  ngOnInit(): void {
    this.api.get<{ content: SpeciesOption[] }>('/api/admin/species?page=0&size=1000').subscribe({
      next: (res) => {
        this.speciesList = res?.content || [];
      },
      error: () => {
        this.speciesList = [];
      },
    });

    this.api.get<{ content: OwnerOption[] }>('/api/admin/users?page=0&size=1000').subscribe({
      next: (res) => {
        this.ownerList = res?.content || [];
      },
      error: () => {
        this.ownerList = [];
      },
    });

    this.treeId = Number(this.route.snapshot.paramMap.get('id'));
    this.isEdit = !!this.treeId;

    if (this.isEdit) {
      this.treeService.getById(this.treeId).subscribe({
        next: (tree) => {
          this.treeData = tree;
          this.form.patchValue({
            speciesId: tree.speciesId,
            ownerId: tree.ownerId ?? null,
            latitude: tree.latitude,
            longitude: tree.longitude,
            plantedDate: parseLocalDate(tree.plantedDate),
            status: tree.status,
            healthStatus: tree.healthStatus,
            description: tree.notes || '',
          });

          // Build existing images list from primary imageUrl + images array
          const seen = new Set<string>();
          const existing: ExistingImage[] = [];

          if (tree.imageUrl) {
            const resolved = resolveImageUrl(tree.imageUrl);
            if (!seen.has(resolved)) {
              seen.add(resolved);
              // Primary image might not have an id in images array, treat as id 0
              const imgFromArray = tree.images?.find((i) => resolveImageUrl(i.url) === resolved);
              existing.push({ id: imgFromArray?.id ?? 0, url: resolved });
            }
          }

          if (tree.images?.length) {
            for (const img of tree.images) {
              const resolved = resolveImageUrl(img.url);
              if (!seen.has(resolved)) {
                seen.add(resolved);
                existing.push({ id: img.id, url: resolved });
              }
            }
          }

          this.existingImages = existing;
        },
        error: () => {
          this.snack.open('Failed to load tree', 'Close', {
            duration: 5000,
            verticalPosition: 'top',
            horizontalPosition: 'end',
            panelClass: 'error-snackbar',
          });
        },
      });
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const files = Array.from(input.files);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          this.newFiles = [...this.newFiles, { file, preview: reader.result }];
        }
      };
      reader.readAsDataURL(file);
    });

    // Reset input so the same file can be selected again if removed
    input.value = '';
  }

  removeExistingImage(id: number): void {
    this.existingImages = this.existingImages.filter((img) => img.id !== id);
    if (id !== 0 && !this.removedImageIds.includes(id)) {
      this.removedImageIds.push(id);
    }
  }

  removeNewFile(index: number): void {
    this.newFiles = this.newFiles.filter((_, i) => i !== index);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving = true;

    const formValue = this.form.value;

    const body: Record<string, unknown> = {
      speciesId: formValue.speciesId,
      ownerId: formValue.ownerId,
      latitude: formValue.latitude ?? 0,
      longitude: formValue.longitude ?? 0,
      status: formValue.status,
      healthStatus: formValue.healthStatus,
      notes: formValue.description || '',
    };

    if (formValue.plantedDate) {
      body['plantedDate'] = formatLocalDate(formValue.plantedDate);
    }

    const doDeleteRemoved = (treeId: number) => {
      if (this.removedImageIds.length === 0) {
        doUpload(treeId);
        return;
      }
      let completed = 0;
      let failed = false;
      for (const imageId of this.removedImageIds) {
        this.treeService.deleteImage(treeId, imageId).subscribe({
          next: () => {
            completed++;
            if (completed === this.removedImageIds.length && !failed) {
              doUpload(treeId);
            }
          },
          error: () => {
            failed = true;
            this.saving = false;
            this.snack.open('Saved but some images could not be removed', 'Close', {
              duration: 5000,
              verticalPosition: 'top',
              horizontalPosition: 'end',
              panelClass: 'error-snackbar',
            });
          },
        });
      }
    };

    const doUpload = (treeId: number) => {
      if (this.newFiles.length === 0) {
        this.finishSave();
        return;
      }
      const files = this.newFiles.map((f) => f.file);
      this.treeService.uploadImages(treeId, files).subscribe({
        next: () => this.finishSave(),
        error: () => {
          this.saving = false;
          this.snack.open('Saved but image upload failed', 'Close', {
            duration: 5000,
            verticalPosition: 'top',
            horizontalPosition: 'end',
            panelClass: 'error-snackbar',
          });
        },
      });
    };

    if (this.isEdit) {
      this.treeService.update(this.treeId!, body).subscribe({
        next: () => doDeleteRemoved(this.treeId!),
        error: (err) => {
          this.saving = false;
          this.snack.open(err?.message || 'Failed to update', 'Close', {
            duration: 5000,
            verticalPosition: 'top',
            horizontalPosition: 'end',
            panelClass: 'error-snackbar',
          });
        },
      });
    } else {
      this.treeService.create(body).subscribe({
        next: (created) => doUpload(created.id),
        error: (err) => {
          this.saving = false;
          this.snack.open(err?.message || 'Failed to create', 'Close', {
            duration: 5000,
            verticalPosition: 'top',
            horizontalPosition: 'end',
            panelClass: 'error-snackbar',
          });
        },
      });
    }
  }

  private finishSave(): void {
    this.saving = false;
    this.snack.open('Saved', 'Close', { duration: 2000 });
    this.router.navigate(['/app/trees']);
  }
}
