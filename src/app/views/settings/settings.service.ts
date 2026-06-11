import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { GeneralSetting, SettingsCategory } from './setting.model';

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private api = inject(ApiService);

  getAllGrouped(): Observable<SettingsCategory[]> {
    return this.api.get<SettingsCategory[]>('/api/admin/settings');
  }

  getByCategory(category: string): Observable<SettingsCategory[]> {
    return this.api.get<SettingsCategory[]>(`/api/admin/settings?category=${encodeURIComponent(category)}`);
  }

  bulkUpdate(settings: GeneralSetting[]): Observable<GeneralSetting[]> {
    const payload = settings.map((s) => ({
      category: s.category,
      settingKey: s.settingKey,
      settingValue: s.settingValue,
      description: s.description,
    }));
    return this.api.post<GeneralSetting[]>('/api/admin/settings/bulk', payload);
  }
}
