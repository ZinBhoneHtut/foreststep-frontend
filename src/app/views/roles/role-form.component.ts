import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { CommonModule } from '@angular/common';
import { RoleService } from './role.service';

@Component({
  selector: 'app-role-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatCheckboxModule,
    TranslateModule,
  ],
  templateUrl: './role-form.component.html',
  styleUrls: ['./role-form.component.scss'],
})
export class RoleFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(RoleService);
  private route = inject(ActivatedRoute);
  router = inject(Router);
  private snack = inject(MatSnackBar);

  isEdit = false;
  itemId?: number;
  saving = false;
  allPermissions: string[] = [];
  selectedPermissions: string[] = [];

  form = this.fb.group({
    name: ['', Validators.required],
    description: [''],
  });

  ngOnInit(): void {
    this.service.getAllPermissions().subscribe({
      next: (perms) => (this.allPermissions = perms || []),
      error: () => (this.allPermissions = []),
    });

    this.itemId = Number(this.route.snapshot.paramMap.get('id'));
    this.isEdit = !!this.itemId;
    if (this.isEdit) {
      this.service.getById(this.itemId).subscribe({
        next: (r) => {
          this.form.patchValue({ name: r.name, description: r.description || '' });
          this.selectedPermissions = r.permissions || [];
        },
        error: () => this.snack.open('Failed to load', 'Close', { duration: 3000 }),
      });
    }
  }

  isSelected(p: string): boolean {
    return this.selectedPermissions.includes(p);
  }

  togglePermission(p: string): void {
    if (this.isSelected(p)) {
      this.selectedPermissions = this.selectedPermissions.filter((x) => x !== p);
    } else {
      this.selectedPermissions = [...this.selectedPermissions, p];
    }
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;

    const body: Record<string, unknown> = {
      name: this.form.value.name,
      description: this.form.value.description || '',
      permissions: this.selectedPermissions,
    };

    const obs = this.isEdit ? this.service.update(this.itemId!, body) : this.service.create(body);
    obs.subscribe({
      next: () => { this.saving = false; this.snack.open('Saved', 'Close', { duration: 2000 }); this.router.navigate(['/app/roles']); },
      error: (err) => { this.saving = false; this.snack.open(err?.message || 'Failed', 'Close', { duration: 3000 }); },
    });
  }
}
