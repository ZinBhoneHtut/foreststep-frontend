import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule } from '@angular/common';
import { SpeciesService } from './species.service';
@Component({
  selector: 'app-species-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    TranslateModule,
  ],
  templateUrl: './species-form.component.html',
  styleUrls: ['./species-form.component.scss'],
})
export class SpeciesFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(SpeciesService);
  private route = inject(ActivatedRoute);
  router = inject(Router);
  private snack = inject(MatSnackBar);

  isEdit = false;
  itemId?: number;
  saving = false;

  form = this.fb.group({
    name: ['', Validators.required],
    scientificName: [''],
    myanmarName: [''],
    nativeRegion: [''],
    description: [''],
    lifespan: [null as number | null],
  });

  ngOnInit(): void {
    this.itemId = Number(this.route.snapshot.paramMap.get('id'));
    this.isEdit = !!this.itemId;
    if (this.isEdit) {
      this.service.getById(this.itemId).subscribe({
        next: (item) => {
          this.form.patchValue({
            name: item.name,
            scientificName: item.scientificName || '',
            myanmarName: item.myanmarName || '',
            nativeRegion: item.nativeRegion || '',
            description: item.description || '',
            lifespan: item.lifespan ?? null,
          });
        },
        error: () => this.snack.open('Failed to load', 'Close', { duration: 3000 }),
      });
    }
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;

    const body: Record<string, unknown> = {
      commonName: this.form.value.name || '',
      scientificName: this.form.value.scientificName || '',
      myanmarName: this.form.value.myanmarName || '',
      nativeRegion: this.form.value.nativeRegion || '',
      description: this.form.value.description || '',
    };
    if (this.form.value.lifespan != null) body['lifespan'] = this.form.value.lifespan;

    const obs = this.isEdit ? this.service.update(this.itemId!, body) : this.service.create(body);
    obs.subscribe({
      next: () => { this.saving = false; this.snack.open('Saved', 'Close', { duration: 2000 }); this.router.navigate(['/app/species']); },
      error: (err) => { this.saving = false; this.snack.open(err?.message || 'Failed', 'Close', { duration: 3000 }); },
    });
  }
}
