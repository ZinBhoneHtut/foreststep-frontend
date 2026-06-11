import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';

export const roleGuard = (allowedRoles: string[]): CanActivateFn => {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const user = auth.currentUser;

    if (!user) {
      router.navigate(['/login']);
      return false;
    }

    const hasRole = allowedRoles.some((role) => {
      // Accept both prefixed and unprefixed forms in case backend changes
      const normalized = role.replace(/^ROLE_/, '');
      return user.roles.includes(role) || user.roles.includes(normalized);
    });
    if (!hasRole) {
      router.navigate(['/']);
      return false;
    }

    return true;
  };
};
