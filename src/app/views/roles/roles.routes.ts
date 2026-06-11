import { Routes } from '@angular/router';
import { RoleListComponent } from './role-list.component';
import { RoleFormComponent } from './role-form.component';

export const ROLES_ROUTES: Routes = [
  { path: '', component: RoleListComponent },
  { path: 'new', component: RoleFormComponent },
  { path: 'edit/:id', component: RoleFormComponent },
];
