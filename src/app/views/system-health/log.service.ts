import { Injectable, inject } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { LogEntry, LogPage } from './log.model';

@Injectable({ providedIn: 'root' })
export class LogService {
  private api = inject(ApiService);
  private url = '/api/admin/logs';

  getLogs(params: {
    date?: string;
    level?: string;
    username?: string;
    sessionId?: string;
    logger?: string;
    page?: number;
    size?: number;
  }): Observable<LogPage> {
    const query: any = {};
    if (params.date) query.date = params.date;
    if (params.level) query.level = params.level;
    if (params.username) query.username = params.username;
    if (params.sessionId) query.sessionId = params.sessionId;
    if (params.logger) query.logger = params.logger;
    query.page = params.page ?? 0;
    query.size = params.size ?? 50;

    return this.api.get<LogPage>(this.url, this.buildParams(query));
  }

  getSystemLogs(params: {
    date?: string;
    level?: string;
    username?: string;
    sessionId?: string;
    logger?: string;
    page?: number;
    size?: number;
  }): Observable<LogPage> {
    const query: any = {};
    if (params.date) query.date = params.date;
    if (params.level) query.level = params.level;
    if (params.username) query.username = params.username;
    if (params.sessionId) query.sessionId = params.sessionId;
    if (params.logger) query.logger = params.logger;
    query.page = params.page ?? 0;
    query.size = params.size ?? 50;

    return this.api.get<LogPage>(this.url + '/system', this.buildParams(query));
  }

  getAuditLogs(params: {
    date?: string;
    action?: string;
    username?: string;
    page?: number;
    size?: number;
  }): Observable<LogPage> {
    const query: any = {};
    if (params.date) query.date = params.date;
    if (params.action) query.action = params.action;
    if (params.username) query.username = params.username;
    query.page = params.page ?? 0;
    query.size = params.size ?? 50;

    return this.api.get<LogPage>(this.url + '/audit', this.buildParams(query));
  }

  getAvailableDates(): Observable<string[]> {
    return this.api.get<string[]>(this.url + '/dates');
  }

  getUserActivity(username: string, limit: number = 100): Observable<LogEntry[]> {
    return this.api.get<LogEntry[]>(this.url + `/user-activity/${username}?limit=${limit}`);
  }

  private buildParams(obj: Record<string, any>): HttpParams {
    let params = new HttpParams();
    Object.entries(obj).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    });
    return params;
  }
}
