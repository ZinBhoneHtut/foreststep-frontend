import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';

interface PublicSettings {
  googleEnabled: boolean;
  googleClientId: string;
  googleMapsApiKey: string;
}

@Injectable({ providedIn: 'root' })
export class ConfigService {
  private http = inject(HttpClient);
  private baseUrl = environment.apiBaseUrl;

  googleEnabled = false;
  googleClientId = '';
  googleMapsApiKey = '';

  async load(): Promise<void> {
    try {
      const res = await lastValueFrom(
        this.http.get<{ data: PublicSettings }>(`${this.baseUrl}/api/settings/public`)
      );
      if (res?.data) {
        this.googleEnabled = res.data.googleEnabled ?? false;
        this.googleClientId = res.data.googleClientId ?? '';
        this.googleMapsApiKey = res.data.googleMapsApiKey ?? '';
      }
    } catch {
      // Fail silently — app should still bootstrap without public settings
      this.googleEnabled = false;
      this.googleClientId = '';
      this.googleMapsApiKey = '';
    }
  }
}
