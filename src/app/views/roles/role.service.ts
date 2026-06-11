import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { Role, RolePage } from './role.model';

@Injectable({ providedIn: 'root' })
export class RoleService {
  private api = inject(ApiService);

  getPage(page: number, size: number, sort: string, search?: string): Observable<RolePage> {
    let url = `/api/admin/roles?page=${page}&size=${size}&sort=${sort}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    return this.api.get<RolePage>(url);
  }

  getById(id: number): Observable<Role> {
    return this.api.get<Role>(`/api/admin/roles/${id}`);
  }

  create(body: Record<string, unknown>): Observable<Role> {
    return this.api.post<Role>('/api/admin/roles', body);
  }

  update(id: number, body: Record<string, unknown>): Observable<Role> {
    return this.api.put<Role>(`/api/admin/roles/${id}`, body);
  }

  delete(id: number): Observable<void> {
    return this.api.delete<void>(`/api/admin/roles/${id}`);
  }

  getAllPermissions(): Observable<string[]> {
    return this.api.get<string[]>('/api/admin/permissions');
  }
}
