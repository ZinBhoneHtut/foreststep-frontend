import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, finalize, map, tap } from 'rxjs/operators';
import { ApiService } from '../core/services/api.service';
import { ApiError } from '../core/models/api-error.model';
import { ViewModeService } from '../layout/view-mode.service';

export interface User {
  id: number;
  username: string;
  fullName: string;
  roles: string[];
}

export interface AuthResponse {
  token: string;
  refreshToken?: string;
  tokenType?: string;
  userId?: number;
  id?: number;
  username: string;
  email?: string;
  fullName: string;
  roles: string[] | Set<string>;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  fullName: string;
  phoneNumber?: string;
  address?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private api = inject(ApiService);
  private router = inject(Router);
  private viewMode = inject(ViewModeService);

  private _user = new BehaviorSubject<User | null>(
    JSON.parse(localStorage.getItem('user') || 'null')
  );

  constructor() {
    // On app startup, ensure view mode matches the stored user's roles
    const storedUser = this.currentUser;
    if (storedUser) {
      const normalized = this.getNormalizedRoles(storedUser.roles);
      if (normalized.includes('ADMIN') || normalized.includes('SYSTEM_ADMIN')) {
        this.viewMode.setMode('admin');
      } else {
        this.viewMode.setMode('user');
      }
    }
  }
  user$ = this._user.asObservable();

  private _token = new BehaviorSubject<string | null>(
    localStorage.getItem('token')
  );
  token$ = this._token.asObservable();

  private _refreshToken = new BehaviorSubject<string | null>(
    localStorage.getItem('refreshToken')
  );
  refreshToken$ = this._refreshToken.asObservable();

  private _loading = new BehaviorSubject<boolean>(false);
  loading$ = this._loading.asObservable();

  private _error = new BehaviorSubject<string | null>(null);
  error$ = this._error.asObservable();

  get isAuthenticated$(): Observable<boolean> {
    return this._token.pipe(map((t) => !!t));
  }

  get isAuthenticated(): boolean {
    return !!this._token.value;
  }

  private getNormalizedRoles(roles: string[] | undefined): string[] {
    return (roles ?? []).map((r) => r.replace(/^ROLE_/, ''));
  }

  private hasRole(role: string): boolean {
    return this.getNormalizedRoles(this._user.value?.roles).includes(role);
  }

  get isAdmin$(): Observable<boolean> {
    return this._user.pipe(
      map((u) => {
        const roles = this.getNormalizedRoles(u?.roles);
        return roles.includes('ADMIN') || roles.includes('SYSTEM_ADMIN');
      })
    );
  }

  get isAdmin(): boolean {
    const roles = this.getNormalizedRoles(this._user.value?.roles);
    return roles.includes('ADMIN') || roles.includes('SYSTEM_ADMIN');
  }

  get isSystemAdmin$(): Observable<boolean> {
    return this._user.pipe(
      map((u) => this.getNormalizedRoles(u?.roles).includes('SYSTEM_ADMIN'))
    );
  }

  get isSystemAdmin(): boolean {
    return this.hasRole('SYSTEM_ADMIN');
  }

  get hasUserRole(): boolean {
    const normalized = this.getNormalizedRoles(this._user.value?.roles);
    return normalized.some((r) => r !== 'ADMIN' && r !== 'SYSTEM_ADMIN');
  }

  get hasBothRoles(): boolean {
    return this.isAdmin && this.hasUserRole;
  }

  get effectiveRoles(): string[] {
    return this._user.value?.roles ?? [];
  }

  get username(): string {
    return this._user.value?.username || '';
  }

  get fullName(): string {
    return this._user.value?.fullName || '';
  }

  get initials(): string {
    const name = this.fullName || this.username || 'U';
    return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
  }

  get currentUser(): User | null {
    return this._user.value;
  }

  private normalizeAuthResponse(res: AuthResponse): { user: User; token: string } {
    const roles = Array.isArray(res.roles) ? res.roles : Array.from(res.roles ?? []);
    const user: User = {
      id: res.userId ?? res.id ?? 0,
      username: res.username,
      fullName: res.fullName,
      roles,
    };
    return { user, token: res.token };
  }

  private applyAuth(res: AuthResponse): void {
    const { user, token } = this.normalizeAuthResponse(res);
    this._token.next(token);
    this._user.next(user);
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));

    if (res.refreshToken) {
      this._refreshToken.next(res.refreshToken);
      localStorage.setItem('refreshToken', res.refreshToken);
    }

    // Route to the correct panel based on roles
    const normalized = this.getNormalizedRoles(user.roles);
    if (normalized.includes('ADMIN') || normalized.includes('SYSTEM_ADMIN')) {
      this.viewMode.setMode('admin');
    } else {
      this.viewMode.setMode('user');
    }
  }

  login(credentials: { username: string; password: string }): Observable<void> {
    this._loading.next(true);
    this._error.next(null);
    return this.api.post<AuthResponse>('/api/auth/login', credentials).pipe(
      tap((res) => this.applyAuth(res)),
      map(() => void 0),
      catchError((err) => {
        this._error.next(err instanceof ApiError ? err.message : 'Login failed');
        return throwError(() => err);
      }),
      finalize(() => this._loading.next(false))
    );
  }

  register(payload: RegisterPayload): Observable<void> {
    this._loading.next(true);
    this._error.next(null);
    return this.api.post<AuthResponse>('/api/auth/register', payload).pipe(
      tap((res) => this.applyAuth(res)),
      map(() => void 0),
      catchError((err) => {
        this._error.next(err instanceof ApiError ? err.message : 'Registration failed');
        return throwError(() => err);
      }),
      finalize(() => this._loading.next(false))
    );
  }

  googleSignIn(idToken: string): Observable<void> {
    this._loading.next(true);
    this._error.next(null);
    return this.api.post<AuthResponse>('/api/auth/oauth2/google', { idToken }).pipe(
      tap((res) => this.applyAuth(res)),
      map(() => void 0),
      catchError((err) => {
        this._error.next(err instanceof ApiError ? err.message : 'Google sign-in failed');
        return throwError(() => err);
      }),
      finalize(() => this._loading.next(false))
    );
  }

  forgotPassword(email: string): Observable<void> {
    this._loading.next(true);
    return this.api.post<void>('/api/auth/forgot-password', { email }).pipe(
      map(() => void 0),
      catchError((err) => {
        this._error.next(err instanceof ApiError ? err.message : 'Failed to request password reset');
        return throwError(() => err);
      }),
      finalize(() => this._loading.next(false))
    );
  }

  resetPassword(token: string, newPassword: string): Observable<void> {
    this._loading.next(true);
    return this.api.post<void>('/api/auth/reset-password', { token, newPassword }).pipe(
      map(() => void 0),
      catchError((err) => {
        this._error.next(err instanceof ApiError ? err.message : 'Failed to reset password');
        return throwError(() => err);
      }),
      finalize(() => this._loading.next(false))
    );
  }

  refreshToken(): Observable<string> {
    const refreshToken = this._refreshToken.value;
    if (!refreshToken) {
      return throwError(() => new Error('No refresh token available'));
    }

    this._loading.next(true);
    this._error.next(null);

    return this.api.post<AuthResponse>('/api/auth/refresh', { refreshToken }).pipe(
      tap((res) => {
        const { user, token } = this.normalizeAuthResponse(res);
        this._token.next(token);
        this._user.next(user);
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        if (res.refreshToken) {
          this._refreshToken.next(res.refreshToken);
          localStorage.setItem('refreshToken', res.refreshToken);
        }
      }),
      map((res) => res.token),
      catchError((err) => {
        this._error.next(err instanceof ApiError ? err.message : 'Session expired. Please sign in again.');
        return throwError(() => err);
      }),
      finalize(() => this._loading.next(false))
    );
  }

  logout(): void {
    this._token.next(null);
    this._user.next(null);
    this._refreshToken.next(null);
    this._error.next(null);
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    this.router.navigate(['/']);
  }
}
