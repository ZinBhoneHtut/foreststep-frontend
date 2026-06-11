import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { Tree, TreePage, TreeActivity } from './tree.model';

@Injectable({ providedIn: 'root' })
export class TreeService {
  private api = inject(ApiService);

  getPage(page: number, size: number, sort: string, search?: string): Observable<TreePage> {
    let url = `/api/admin/trees?page=${page}&size=${size}&sort=${sort}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    return this.api.get<TreePage>(url);
  }

  getById(id: number): Observable<Tree> {
    return this.api.get<Tree>(`/api/admin/trees/${id}`);
  }

  create(body: Record<string, unknown>): Observable<Tree> {
    return this.api.post<Tree>('/api/admin/trees', body);
  }

  update(id: number, body: Record<string, unknown>): Observable<Tree> {
    return this.api.put<Tree>(`/api/admin/trees/${id}`, body);
  }

  delete(id: number): Observable<void> {
    return this.api.delete<void>(`/api/admin/trees/${id}`);
  }

  uploadImages(id: number, files: File[]): Observable<void> {
    const fd = new FormData();
    files.forEach((f) => fd.append('files', f));
    return this.api.postFormData<void>(`/api/admin/trees/${id}/images`, fd);
  }

  deleteImage(treeId: number, imageId: number): Observable<void> {
    return this.api.delete<void>(`/api/admin/trees/${treeId}/images/${imageId}`);
  }

  getMyTrees(): Observable<Tree[]> {
    return this.api.get<Tree[]>('/api/user/trees');
  }

  getMyTreeById(id: number): Observable<Tree> {
    return this.api.get<Tree>(`/api/user/trees/${id}`);
  }

  // ===== Activity CRUD =====

  getActivities(treeId: number): Observable<TreeActivity[]> {
    return this.api.get<TreeActivity[]>(`/api/tree-activities/tree/${treeId}`);
  }

  createActivity(body: Record<string, unknown>): Observable<TreeActivity> {
    return this.api.post<TreeActivity>('/api/tree-activities', body);
  }

  updateActivity(id: number, body: Record<string, unknown>): Observable<TreeActivity> {
    return this.api.put<TreeActivity>(`/api/tree-activities/${id}`, body);
  }

  deleteActivity(id: number): Observable<void> {
    return this.api.delete<void>(`/api/tree-activities/${id}`);
  }
}
