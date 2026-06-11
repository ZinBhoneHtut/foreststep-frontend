import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { Species, SpeciesPage } from './species.model';

@Injectable({ providedIn: 'root' })
export class SpeciesService {
  private api = inject(ApiService);

  getPage(page: number, size: number, sort: string, search?: string): Observable<SpeciesPage> {
    let url = `/api/admin/species?page=${page}&size=${size}&sort=${sort}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    return this.api.get<SpeciesPage>(url);
  }

  getById(id: number): Observable<Species> {
    return this.api.get<Species>(`/api/admin/species/${id}`);
  }

  create(body: Record<string, unknown>): Observable<Species> {
    return this.api.post<Species>('/api/admin/species', body);
  }

  update(id: number, body: Record<string, unknown>): Observable<Species> {
    return this.api.put<Species>(`/api/admin/species/${id}`, body);
  }

  delete(id: number): Observable<void> {
    return this.api.delete<void>(`/api/admin/species/${id}`);
  }
}
