import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { MatCardModule } from '@angular/material/card';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CommonModule } from '@angular/common';
import { SettingsService } from './settings.service';
import { GeneralSetting, SettingsCategory } from './setting.model';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatExpansionModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    TranslateModule,
  ],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss'],
})
export class SettingsComponent implements OnInit {
  private service = inject(SettingsService);
  private snack = inject(MatSnackBar);

  categories: SettingsCategory[] = [];
  loading = false;
  saving = false;
  private dirtySettings = new Set<number>();

  ngOnInit(): void {
    this.loadSettings();
  }

  loadSettings(): void {
    this.loading = true;
    this.service.getAllGrouped().subscribe({
      next: (data) => {
        this.categories = data;
        this.loading = false;
        this.dirtySettings.clear();
      },
      error: () => {
        this.loading = false;
        this.snack.open('Failed to load settings', 'Close', { duration: 4000 });
      },
    });
  }

  markDirty(setting: GeneralSetting): void {
    this.dirtySettings.add(setting.id);
  }

  get isDirty(): boolean {
    return this.dirtySettings.size > 0;
  }

  getDirtySettings(): GeneralSetting[] {
    const dirty: GeneralSetting[] = [];
    for (const cat of this.categories) {
      for (const s of cat.settings) {
        if (this.dirtySettings.has(s.id)) {
          dirty.push(s);
        }
      }
    }
    return dirty;
  }

  saveAll(): void {
    const dirty = this.getDirtySettings();
    if (!dirty.length) return;

    this.saving = true;
    this.service.bulkUpdate(dirty).subscribe({
      next: () => {
        this.saving = false;
        this.dirtySettings.clear();
        this.snack.open('Settings saved successfully', 'Close', { duration: 3000 });
      },
      error: () => {
        this.saving = false;
        this.snack.open('Failed to save settings', 'Close', { duration: 4000 });
      },
    });
  }

  getCategoryIcon(category: string): string {
    switch (category.toUpperCase()) {
      case 'EMAIL': return 'email';
      case 'MINIO': return 'storage';
      case 'APP': return 'settings_applications';
      case 'JWT': return 'vpn_key';
      default: return 'tune';
    }
  }
}
