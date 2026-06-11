import { Routes } from '@angular/router';
import { authGuard } from './auth/auth.guard';
import { roleGuard } from './auth/role.guard';
import { publicOnlyGuard } from './auth/public-only.guard';
import { LoginComponent } from './auth/login.component';
import { SignupComponent } from './auth/signup.component';
import { ForgotPasswordComponent } from './auth/forgot-password.component';
import { ResetPasswordComponent } from './auth/reset-password.component';
import { PublicLayoutComponent } from './layout/public-layout.component';
import { AppLayoutComponent } from './layout/app-layout.component';

export const routes: Routes = [
  {
    path: '',
    component: PublicLayoutComponent,
    canActivate: [publicOnlyGuard],
    children: [
      {
        path: '',
        loadComponent: () => import('./views/landing/landing.component').then(m => m.LandingComponent),
      },
      { path: 'signin', component: LoginComponent },
      { path: 'signup', component: SignupComponent },
      { path: 'forgot-password', component: ForgotPasswordComponent },
      { path: 'reset-password', component: ResetPasswordComponent },
    ],
  },
  {
    path: 'app',
    component: AppLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', loadComponent: () => import('./views/user-home/home-router.component').then(m => m.HomeRouterComponent) },
      {
        path: 'trees',
        loadChildren: () => import('./views/trees/trees.routes').then(m => m.TREES_ROUTES),
        canActivate: [roleGuard(['ROLE_ADMIN'])],
      },
      {
        path: 'species',
        loadChildren: () => import('./views/species/species.routes').then(m => m.SPECIES_ROUTES),
        canActivate: [roleGuard(['ROLE_ADMIN'])],
      },
      {
        path: 'users',
        loadChildren: () => import('./views/users/users.routes').then(m => m.USERS_ROUTES),
        canActivate: [roleGuard(['ROLE_ADMIN'])],
      },
      {
        path: 'roles',
        loadChildren: () => import('./views/roles/roles.routes').then(m => m.ROLES_ROUTES),
        canActivate: [roleGuard(['ROLE_SYSTEM_ADMIN'])],
      },
      {
        path: 'settings',
        loadChildren: () => import('./views/settings/settings.routes').then(m => m.SETTINGS_ROUTES),
        canActivate: [roleGuard(['ROLE_SYSTEM_ADMIN'])],
      },
      {
        path: 'system',
        loadComponent: () => import('./views/system-health/system-health.component').then(m => m.SystemHealthComponent),
        canActivate: [roleGuard(['ROLE_SYSTEM_ADMIN'])],
      },
      {
        path: 'my-trees',
        loadComponent: () => import('./views/my-trees/my-trees.component').then(m => m.MyTreesComponent),
      },
      {
        path: 'my-trees/:id',
        loadComponent: () => import('./views/trees/tree-detail.component').then(m => m.TreeDetailComponent),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
