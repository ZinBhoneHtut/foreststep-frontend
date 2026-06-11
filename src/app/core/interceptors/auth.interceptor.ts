import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, shareReplay, switchMap, throwError } from 'rxjs';
import { ApiError } from '../models/api-error.model';
import { AuthService } from '../../auth/auth.service';

let refreshInProgress: ReturnType<typeof doRefresh> | null = null;

function doRefresh(authService: AuthService) {
  return authService.refreshToken().pipe(
    shareReplay(1),
    catchError((err) => {
      refreshInProgress = null;
      authService.logout();
      return throwError(() => err);
    })
  );
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = localStorage.getItem('token');

  // Attach current access token to outgoing requests
  if (token) {
    req = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` },
    });
  }

  const isAuthEndpoint =
    req.url.includes('/api/auth/login') ||
    req.url.includes('/api/auth/register') ||
    req.url.includes('/api/auth/refresh');

  return next(req).pipe(
    catchError((error) => {
      if (!error.error) {
        return throwError(
          () =>
            new ApiError({
              timestamp: new Date().toISOString(),
              status: 0,
              errorCode: 'NETWORK_ERROR',
              message: error.message || 'Network error. Please check your connection.',
              path: req.url,
            })
        );
      }

      const apiError = new ApiError({
        timestamp: error.error.timestamp || new Date().toISOString(),
        status: error.error.status || error.status,
        errorCode: error.error.errorCode,
        message: error.error.message,
        path: error.error.path || req.url,
        details: error.error.details,
      });

      // If unauthorized and not on an auth endpoint, try to refresh the token
      if (apiError.isUnauthorized() && !isAuthEndpoint) {
        if (!refreshInProgress) {
          refreshInProgress = doRefresh(authService);
        }

        return refreshInProgress.pipe(
          switchMap((newToken) => {
            const retryReq = req.clone({
              setHeaders: { Authorization: `Bearer ${newToken}` },
            });
            return next(retryReq);
          }),
          catchError((refreshErr) => {
            refreshInProgress = null;
            return throwError(() => refreshErr);
          })
        );
      }

      return throwError(() => apiError);
    })
  );
};
