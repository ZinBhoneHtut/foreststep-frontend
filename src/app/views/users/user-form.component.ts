import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule } from '@angular/common';
import { UserService } from './user.service';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    TranslateModule,
  ],
  templateUrl: './user-form.component.html',
  styleUrls: ['./user-form.component.scss'],
})
export class UserFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(UserService);
  private route = inject(ActivatedRoute);
  router = inject(Router);
  private snack = inject(MatSnackBar);

  isEdit = false;
  itemId?: number;
  saving = false;
  roleOptions: string[] = [];

  form = this.fb.group({
    username: ['', Validators.required],
    fullName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    password: [''],
    roles: [[] as string[]],
    active: [true],
  });

  ngOnInit(): void {
    this.service.getRoles().subscribe({
      next: (roles) => (this.roleOptions = roles || []),
      error: () => (this.roleOptions = []),
    });

    this.itemId = Number(this.route.snapshot.paramMap.get('id'));
    this.isEdit = !!this.itemId;

    // Password is required for new users, optional when editing
    if (!this.isEdit) {
      this.form.get('password')?.addValidators(Validators.required);
      this.form.get('password')?.updateValueAndValidity();
    }

    if (this.isEdit) {
      this.service.getById(this.itemId).subscribe({
        next: (u) => {
          this.form.patchValue({
            username: u.username,
            fullName: u.fullName || '',
            email: u.email,
            phone: u.phone || '',
            roles: u.roles || [],
            active: u.active,
          });
        },
        error: () => this.snack.open('Failed to load', 'Close', { duration: 3000 }),
      });
    }

    // Clear server errors when user types again
    Object.keys(this.form.controls).forEach((key) => {
      this.form.get(key)?.valueChanges.subscribe(() => {
        const control = this.form.get(key);
        if (control?.hasError('server')) {
          const errors = { ...control.errors };
          delete errors['server'];
          control.setErrors(Object.keys(errors).length ? errors : null);
        }
      });
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving = true;

    const body: Record<string, unknown> = {
      username: this.form.value.username,
      fullName: this.form.value.fullName || '',
      email: this.form.value.email,
      phone: this.form.value.phone || '',
      roles: this.form.value.roles || [],
      active: this.form.value.active,
    };
    if (this.form.value.password) body['password'] = this.form.value.password;

    const obs = this.isEdit ? this.service.update(this.itemId!, body) : this.service.create(body);
    obs.subscribe({
      next: () => {
        this.saving = false;
        this.snack.open('Saved', 'Close', { duration: 2000 });
        this.router.navigate(['/app/users']);
      },
      error: (err) => {
        this.saving = false;

        // Map server field errors onto the form controls
        if (err?.details && typeof err.details === 'object') {
          let mapped = false;
          Object.entries(err.details).forEach(([field, msg]) => {
            const control = this.form.get(field);
            if (control) {
              control.setErrors({ server: msg });
              mapped = true;
            }
          });

          if (!mapped) {
            this.snack.open(err.message || 'Failed', 'Close', { duration: 3000 });
          }
        } else {
          this.snack.open(err?.message || 'Failed', 'Close', { duration: 3000 });
        }
      },
    });
  }
}
