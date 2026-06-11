import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { User, UserPage } from './user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private api = inject(ApiService);

  getPage(page: number, size: number, sort: string, search?: string): Observable<UserPage> {
    let url = `/api/admin/users?page=${page}&size=${size}&sort=${sort}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    return this.api.get<UserPage>(url);
  }

  getById(id: number): Observable<User> {
    return this.api.get<User>(`/api/admin/users/${id}`);
  }

  create(body: Record<string, unknown>): Observable<User> {
    return this.api.post<User>('/api/admin/users', body);
  }

  update(id: number, body: Record<string, unknown>): Observable<User> {
    return this.api.put<User>(`/api/admin/users/${id}`, body);
  }

  delete(id: number): Observable<void> {
    return this.api.delete<void>(`/api/admin/users/${id}`);
  }

  getRoles(): Observable<string[]> {
    return this.api.get<string[]>('/api/admin/roles/names');
  }
}
