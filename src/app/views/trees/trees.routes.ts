import { Routes } from '@angular/router';
import { TreeListComponent } from './tree-list.component';
import { TreeFormComponent } from './tree-form.component';
import { TreeDetailComponent } from './tree-detail.component';

export const TREES_ROUTES: Routes = [
  { path: '', component: TreeListComponent },
  { path: 'new', component: TreeFormComponent },
  { path: 'edit/:id', component: TreeFormComponent },
  { path: ':id', component: TreeDetailComponent },
];
